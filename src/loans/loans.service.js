import { Dependencies, ForbiddenException, Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Book } from '../books/book.entity';
import { Loan } from './loan.entity';

@Injectable()
@Dependencies(getRepositoryToken(Loan), getRepositoryToken(Book))
export class LoansService {
  constructor(loansRepository, booksRepository) {
    this.loansRepository = loansRepository;
    this.booksRepository = booksRepository;
  }

  toResponse(loan) {
    return {
      id: loan.id,
      user_id: loan.user_id,
      book_id: loan.book_id,
      borrow_date: loan.borrow_date,
      return_date: loan.return_date,
      status: loan.status,
      created_at: loan.created_at,
      updated_at: loan.updated_at,
      book: loan.book ? { id: loan.book.id, title: loan.book.title, author: loan.book.author } : null,
      user: loan.user ? { id: loan.user.id, name: loan.user.name, email: loan.user.email } : null,
    };
  }

  async findEntity(id) {
    const loan = await this.loansRepository.findOne({
      where: { id: Number(id) },
      relations: { book: true, user: true },
    });
    if (!loan) throw new NotFoundException('Data peminjaman tidak ditemukan');
    return loan;
  }

  async findOwnedLoan(id, userId) {
    const loan = await this.findEntity(id);
    if (loan.user_id !== Number(userId)) {
      throw new ForbiddenException('Anda tidak memiliki izin untuk mengubah peminjaman ini');
    }
    return loan;
  }

  async findAllByUser(userId) {
    const loans = await this.loansRepository.find({
      where: { user_id: Number(userId) },
      relations: { book: true, user: true },
      order: { created_at: 'DESC' },
    });
    return loans.map((loan) => this.toResponse(loan));
  }

  async findOne(id, userId) {
    const loan = await this.findOwnedLoan(id, userId);
    return this.toResponse(loan);
  }

  async create(data, userId) {
    const book = await this.booksRepository.findOne({ where: { id: Number(data.book_id) } });
    if (!book) throw new NotFoundException('Buku tidak ditemukan');
    if (book.stock <= 0) {
      throw new UnprocessableEntityException({
        message: 'Stok buku habis',
        errors: { book_id: ['Stok buku sedang kosong'] },
      });
    }

    book.stock -= 1;
    await this.booksRepository.save(book);

    const today = new Date().toISOString().slice(0, 10);
    const loan = await this.loansRepository.save(
      this.loansRepository.create({
        user_id: Number(userId),
        book_id: book.id,
        borrow_date: data.borrow_date || today,
        return_date: data.return_date || null,
        status: 'Dipinjam',
      }),
    );
    return this.toResponse(await this.findEntity(loan.id));
  }

  async update(id, data, userId) {
    const loan = await this.findOwnedLoan(id, userId);
    const nextStatus = data.status || 'Dikembalikan';

    if (loan.status !== 'Dikembalikan' && nextStatus === 'Dikembalikan') {
      const book = await this.booksRepository.findOne({ where: { id: loan.book_id } });
      if (book) {
        book.stock += 1;
        await this.booksRepository.save(book);
      }
      loan.return_date = data.return_date || new Date().toISOString().slice(0, 10);
    }

    loan.status = nextStatus;
    await this.loansRepository.save(loan);
    return this.toResponse(await this.findEntity(loan.id));
  }

  async remove(id, userId) {
    const loan = await this.findOwnedLoan(id, userId);
    if (loan.status !== 'Dikembalikan') {
      const book = await this.booksRepository.findOne({ where: { id: loan.book_id } });
      if (book) {
        book.stock += 1;
        await this.booksRepository.save(book);
      }
    }
    await this.loansRepository.remove(loan);
    return { message: 'Data peminjaman berhasil dihapus' };
  }
}
