import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { getContractInstance } from '@/lib/utils'

type AttendanceRecordOnChain = {
  subject: string
  timestamp: bigint
  present: boolean
  faculty: string
}

interface ContractContextType {
  isReady: boolean
  ensureReady: () => Promise<void>
  markAttendance: (studentId: string, subject: string, present: boolean) => Promise<string | null>
  getStudentRecords: (studentId: string) => Promise<AttendanceRecordOnChain[]>
}

const ContractContext = createContext<ContractContextType | undefined>(undefined)

export const ContractProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isReady, setIsReady] = useState(false)
  const [contract, setContract] = useState<any>(null)

  const ensureReady = useCallback(async () => {
    if (contract) return
    const c = await getContractInstance().catch(() => null)
    if (c) {
      setContract(c)
      setIsReady(true)
    }
  }, [contract])

  const markAttendance = useCallback(async (studentId: string, subject: string, present: boolean) => {
    await ensureReady()
    if (!contract) return null
    // Graceful feature detection: use attendance method if present
    if (typeof contract.markAttendance === 'function') {
      const tx = await contract.markAttendance(studentId, subject, present)
      const receipt = await tx.wait()
      return receipt?.hash ?? tx?.hash ?? null
    }
    // If only CertiChain document contract exists, fallback no-op
    return null
  }, [contract, ensureReady])

  const getStudentRecords = useCallback(async (studentId: string) => {
    await ensureReady()
    if (!contract) return []
    if (typeof contract.getStudentRecords === 'function') {
      const records = await contract.getStudentRecords(studentId)
      return records as AttendanceRecordOnChain[]
    }
    return []
  }, [contract, ensureReady])

  const value: ContractContextType = useMemo(() => ({
    isReady,
    ensureReady,
    markAttendance,
    getStudentRecords,
  }), [isReady, ensureReady, markAttendance, getStudentRecords])

  return (
    <ContractContext.Provider value={value}>
      {children}
    </ContractContext.Provider>
  )
}

export const useContract = () => {
  const ctx = useContext(ContractContext)
  if (!ctx) throw new Error('useContract must be used within a ContractProvider')
  return ctx
}


