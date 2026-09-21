import { Book, BookIssue } from '../types';
import { INITIAL_BOOKS, INITIAL_BOOK_ISSUES } from './mockData';

let booksStore = [...INITIAL_BOOKS];
let issuesStore = [...INITIAL_BOOK_ISSUES];

export const libraryService = {
  async getBooks(search?: string): Promise<Book[]> {
    if (!search) return [...booksStore];
    const q = search.toLowerCase();
    return booksStore.filter((b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.isbn.includes(q));
  },

  async getIssuedBooks(): Promise<BookIssue[]> {
    return [...issuesStore];
  },

  async issueBook(bookId: string, memberName: string, memberId: string, memberRole: 'student' | 'teacher' | 'staff' = 'student'): Promise<BookIssue> {
    const book = booksStore.find((b) => b.id === bookId);
    if (!book || book.copiesAvailable <= 0) throw new Error('Book copy not available');

    book.copiesAvailable -= 1;
    if (book.copiesAvailable === 0) book.status = 'out_of_stock';
    else if (book.copiesAvailable < 5) book.status = 'low_stock';

    const now = new Date();
    const due = new Date();
    due.setDate(now.getDate() + 14);

    const issueRecord: BookIssue = {
      id: `iss-${Date.now()}`,
      bookId,
      bookTitle: book.title,
      memberId,
      memberName,
      memberRole,
      issueDate: now.toISOString().split('T')[0],
      dueDate: due.toISOString().split('T')[0],
      fineAmount: 0,
      status: 'issued',
    };

    issuesStore = [issueRecord, ...issuesStore];
    return issueRecord;
  },

  async returnBook(issueId: string): Promise<void> {
    const record = issuesStore.find((i) => i.id === issueId);
    if (!record) return;
    record.status = 'returned';
    record.returnDate = new Date().toISOString().split('T')[0];

    const book = booksStore.find((b) => b.id === record.bookId);
    if (book) {
      book.copiesAvailable += 1;
      book.status = 'available';
    }
  },

  async getLibraryMetrics() {
    const totalBooks = booksStore.reduce((acc, b) => acc + b.copiesTotal, 0);
    const issuedBooks = issuesStore.filter((i) => i.status === 'issued' || i.status === 'overdue').length;
    const overdueCount = issuesStore.filter((i) => i.status === 'overdue').length;
    return {
      totalTitles: booksStore.length,
      totalVolumes: totalBooks,
      issuedBooks,
      overdueCount,
      activeReservations: 18,
      collectedFinesThisMonth: 2840,
    };
  },
};
