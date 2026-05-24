import React, { createContext, useContext, useState, useEffect } from 'react';
import { Transaction, ProjectMock, ApproverMock } from './types';
import { mockTransactions, mockProjects, mockApprovers } from './mockData';

interface TransactionsContextType {
  transactions: Transaction[];
  projects: ProjectMock[];
  approvers: ApproverMock[];
  addTransaction: (transaction: Omit<Transaction, 'id'> & { id?: string }) => void;
  deleteTransaction: (id: string) => void;
  updateStatus: (id: string, status: Transaction['status']) => void;
}

const TransactionsContext = createContext<TransactionsContextType | undefined>(undefined);

export const TransactionsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('asset_hub_transactions');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error parsing transactions from localStorage', e);
      }
    }
    return mockTransactions;
  });

  useEffect(() => {
    localStorage.setItem('asset_hub_transactions', JSON.stringify(transactions));
  }, [transactions]);

  const addTransaction = (newTx: Omit<Transaction, 'id'> & { id?: string }) => {
    const year = new Date().getFullYear();
    const count = transactions.length + 1;
    const padding = String(count).padStart(3, '0');
    const newId = newTx.id || `TXN-ORD-${year}-${padding}`;

    const transactionWithId: Transaction = {
      ...newTx,
      id: newId,
    } as Transaction;

    setTransactions((prev) => [transactionWithId, ...prev]);
  };

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  };

  const updateStatus = (id: string, status: Transaction['status']) => {
    setTransactions((prev) =>
      prev.map((tx) => (tx.id === id ? { ...tx, status } : tx))
    );
  };

  return (
    <TransactionsContext.Provider
      value={{
        transactions,
        projects: mockProjects,
        approvers: mockApprovers,
        addTransaction,
        deleteTransaction,
        updateStatus,
      }}
    >
      {children}
    </TransactionsContext.Provider>
  );
};

export const useTransactions = () => {
  const context = useContext(TransactionsContext);
  if (!context) {
    throw new Error('useTransactions must be used within a TransactionsProvider');
  }
  return context;
};
