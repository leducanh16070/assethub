import React, { createContext, useContext, useState, useEffect } from 'react';
import { Transaction, ProjectMock, ApproverMock } from './types';
import { mockTransactions, mockProjects, mockApprovers } from './mockData';
import api from '../../services/api';

import { useHybridData } from '../../hooks/useHybridData';

interface TransactionsContextType {
  transactions: Transaction[];
  projects: ProjectMock[];
  approvers: ApproverMock[];
  addTransaction: (transaction: Omit<Transaction, 'id'> & { id?: string }) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  updateStatus: (id: string, status: Transaction['status']) => Promise<void>;
  loadTransactions: () => Promise<void>;
}

const TransactionsContext = createContext<TransactionsContextType | undefined>(undefined);

export const TransactionsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Sync state with back-end REST endpoints using useHybridData
  const { 
    data: transactions, 
    loading, 
    isOfflineMode, 
    createItem, 
    updateItem, 
    deleteItem, 
    refetch: loadTransactions 
  } = useHybridData<Transaction>('transactions', { realtime: true, fallbackData: mockTransactions });

  const addTransaction = async (newTx: Omit<Transaction, 'id'> & { id?: string }) => {
    const year = new Date().getFullYear();
    const count = transactions.length + 1;
    const padding = String(count).padStart(3, '0');
    const newId = newTx.id || `TXN-ORD-${year}-${padding}`;

    const transactionWithId: Transaction = {
      ...newTx,
      id: newId,
    } as Transaction;

    try {
      await createItem(transactionWithId);
    } catch (err) {
      console.error('Failed posting transaction, updating local state.', err);
    }
  };

  const deleteTransaction = async (id: string) => {
    try {
      await deleteItem(id);
    } catch (err) {
      console.error('Failed deleting from server, fallback to local', err);
    }
  };

  const updateStatus = async (id: string, status: Transaction['status']) => {
    try {
      const existing = transactions.find((tx) => tx.id === id);
      if (existing) {
        await updateItem(id, { ...existing, status });
      }
    } catch (err) {
      console.error('Failed updating status on server, fallback to local', err);
    }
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
        loadTransactions,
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
