import React, { createContext, useContext, useState } from 'react';
import { AttendanceRecord } from '@/types/auth';

interface AttendanceContextType {
  records: AttendanceRecord[];
  addRecord: (record: Omit<AttendanceRecord, 'id' | 'blockHash' | 'transactionId'>) => void;
  getStudentRecords: (studentId: string) => AttendanceRecord[];
  getSubjectRecords: (subject: string) => AttendanceRecord[];
}

const AttendanceContext = createContext<AttendanceContextType | undefined>(undefined);

// Mock blockchain simulation functions
const generateBlockHash = () => `0x${Math.random().toString(16).substr(2, 16)}`;
const generateTransactionId = () => `tx_${Math.random().toString(16).substr(2, 12)}`;

export const AttendanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);

  const addRecord = (recordData: Omit<AttendanceRecord, 'id' | 'blockHash' | 'transactionId'>) => {
    const newRecord: AttendanceRecord = {
      ...recordData,
      id: `rec_${Date.now()}`,
      blockHash: generateBlockHash(),
      transactionId: generateTransactionId()
    };
    
    setRecords(prev => [...prev, newRecord]);
  };

  const getStudentRecords = (studentId: string) => {
    return records.filter(record => record.studentId === studentId);
  };

  const getSubjectRecords = (subject: string) => {
    return records.filter(record => record.subject === subject);
  };

  const value: AttendanceContextType = {
    records,
    addRecord,
    getStudentRecords,
    getSubjectRecords
  };

  return (
    <AttendanceContext.Provider value={value}>
      {children}
    </AttendanceContext.Provider>
  );
};

export const useAttendance = () => {
  const context = useContext(AttendanceContext);
  if (context === undefined) {
    throw new Error('useAttendance must be used within an AttendanceProvider');
  }
  return context;
};