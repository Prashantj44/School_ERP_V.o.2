import React, { useState, useEffect } from 'react';
import { libraryService } from '../../services/library';
import { Book, BookIssue } from '../../types';
import { DataTable, Column } from '../common/DataTable';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { PageHeader } from '../common/PageHeader';
import { useAuth } from '../../context/AuthContext';
import {
  BookOpen,
  Plus,
  ArrowRightLeft,
  CheckCircle2,
  Clock,
  Search,
  Bookmark,
  Calendar,
} from 'lucide-react';

export const LibraryModule: React.FC = () => {
  const { addToast } = useAuth();
  const [books, setBooks] = useState<Book[]>([]);
  const [issuedBooks, setIssuedBooks] = useState<BookIssue[]>([]);
  const [activeTab, setActiveTab] = useState<'catalog' | 'circulation'>('catalog');
  const [loading, setLoading] = useState(true);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  // Issue form
  const [memberName, setMemberName] = useState('Rahul Sharma');
  const [memberId, setMemberId] = useState('ADM-2023-0104');

  const loadData = async () => {
    setLoading(true);
    const [bks, iss] = await Promise.all([
      libraryService.getBooks(),
      libraryService.getIssuedBooks(),
    ]);
    setBooks(bks);
    setIssuedBooks(iss);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleIssueBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBook) return;

    await libraryService.issueBook(selectedBook.id, memberName, memberId, 'student');
    setShowIssueModal(false);
    addToast('Book Checked Out', `Issued "${selectedBook.title}" to ${memberName}. Due in 14 days.`, 'success');
    loadData();
  };

  const handleReturnBook = async (issueId: string) => {
    await libraryService.returnBook(issueId);
    addToast('Book Returned', 'Catalog inventory updated.', 'success');
    loadData();
  };

  const catalogColumns: Column<Book>[] = [
    {
      key: 'title',
      header: 'Title & Author',
      accessor: (b) => b.title,
      render: (b) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-white block">
            {b.title}
          </span>
          <span className="text-[11px] text-slate-400">
            by {b.author} • {b.edition}
          </span>
        </div>
      ),
    },
    {
      key: 'isbn',
      header: 'ISBN',
      accessor: (b) => b.isbn,
      className: 'font-mono text-xs text-slate-500',
    },
    {
      key: 'category',
      header: 'Category',
      accessor: (b) => b.category,
      render: (b) => (
        <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
          {b.category}
        </span>
      ),
    },
    {
      key: 'location',
      header: 'Shelf / Location',
      accessor: (b) => b.shelfLocation,
      className: 'font-mono text-xs font-semibold text-blue-600 dark:text-blue-400',
    },
    {
      key: 'availability',
      header: 'Stock / Available',
      accessor: (b) => `${b.copiesAvailable}/${b.copiesTotal}`,
      render: (b) => (
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-900 dark:text-white">
            {b.copiesAvailable}
          </span>
          <span className="text-slate-400 text-xs">/ {b.copiesTotal} total</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      accessor: (b) => b.status,
      render: (b) => <StatusBadge status={b.status} />,
    },
  ];

  const circulationColumns: Column<BookIssue>[] = [
    {
      key: 'book',
      header: 'Book Title',
      accessor: (i) => i.bookTitle,
      render: (i) => (
        <span className="font-bold text-slate-900 dark:text-white block">
          {i.bookTitle}
        </span>
      ),
    },
    {
      key: 'member',
      header: 'Borrower',
      accessor: (i) => i.memberName,
      render: (i) => (
        <div>
          <span className="font-semibold text-slate-800 dark:text-slate-200 block">
            {i.memberName}
          </span>
          <span className="text-[11px] text-slate-400 font-mono">
            {i.memberId} ({i.memberRole})
          </span>
        </div>
      ),
    },
    {
      key: 'dates',
      header: 'Issue & Due Date',
      accessor: (i) => i.dueDate,
      render: (i) => (
        <div>
          <p className="text-xs text-slate-600 dark:text-slate-300">Issued: {i.issueDate}</p>
          <p className="text-xs font-bold text-slate-900 dark:text-white font-mono">Due: {i.dueDate}</p>
        </div>
      ),
    },
    {
      key: 'fine',
      header: 'Accrued Fine',
      accessor: (i) => i.fineAmount,
      render: (i) => (
        <span className={`font-mono font-bold ${i.fineAmount > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
          ${i.fineAmount}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      accessor: (i) => i.status,
      render: (i) => <StatusBadge status={i.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Library & Knowledge Resource Center"
        subtitle="Catalog discovery, circulation management, ISBN indexing, and fine tracking."
        breadcrumbs={[
          { label: 'Operations', view: 'library' },
          { label: 'Library Management' },
        ]}
      />

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs sm:text-sm">
        <button
          onClick={() => setActiveTab('catalog')}
          className={`flex items-center gap-2 px-4 py-2.5 font-semibold border-b-2 transition-colors -mb-px ${
            activeTab === 'catalog'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Library Catalog ({books.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('circulation')}
          className={`flex items-center gap-2 px-4 py-2.5 font-semibold border-b-2 transition-colors -mb-px ${
            activeTab === 'circulation'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <ArrowRightLeft className="w-4 h-4" />
          <span>Active Circulation ({issuedBooks.length})</span>
        </button>
      </div>

      {activeTab === 'catalog' ? (
        <DataTable
          data={books}
          columns={catalogColumns}
          keyExtractor={(b) => b.id}
          searchPlaceholder="Search by title, author, or ISBN barcode..."
          searchKeys={['title', 'author', 'isbn', 'category']}
          rowActions={[
            {
              label: 'Issue Book',
              icon: <ArrowRightLeft className="w-3.5 h-3.5 text-blue-500" />,
              onClick: (b) => {
                setSelectedBook(b);
                setShowIssueModal(true);
              },
            },
          ]}
        />
      ) : (
        <DataTable
          data={issuedBooks}
          columns={circulationColumns}
          keyExtractor={(i) => i.id}
          searchPlaceholder="Search borrowers or book titles..."
          searchKeys={['bookTitle', 'memberName', 'memberId']}
          rowActions={[
            {
              label: 'Process Return',
              icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />,
              onClick: (i) => handleReturnBook(i.id),
            },
          ]}
        />
      )}

      {/* Book Issue Modal */}
      <Modal
        isOpen={showIssueModal}
        onClose={() => setShowIssueModal(false)}
        title="Issue Book to Member"
        subtitle={selectedBook ? `"${selectedBook.title}" (Copies Available: ${selectedBook.copiesAvailable})` : ''}
        maxWidth="md"
      >
        {selectedBook && (
          <form onSubmit={handleIssueBook} className="space-y-4 text-xs sm:text-sm">
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Borrower Full Name *
              </label>
              <input
                type="text"
                required
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Student Admission ID or Staff Code *
              </label>
              <input
                type="text"
                required
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                placeholder="ADM-2023-0104"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div className="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-lg border border-blue-200 dark:border-blue-900 text-xs text-blue-700 dark:text-blue-300">
              Loan duration is set to 14 days standard academic circulation. Automated return reminders will be dispatched 48 hours prior to due date.
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowIssueModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs"
              >
                Confirm Book Issue
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
