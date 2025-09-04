import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Ethers helper to get a contract instance using window.ethereum
// Note: This returns a signer-connected contract; ensure MetaMask is available
import { ethers } from "ethers"
import { CONTRACT_CONFIG, finalABI } from "../contractABI"

export async function getContractInstance() {
  if (!(window as any).ethereum) {
    throw new Error("MetaMask not found. Please install MetaMask.")
  }
  const provider = new ethers.BrowserProvider((window as any).ethereum)
  const signer = await provider.getSigner()
  return new ethers.Contract(CONTRACT_CONFIG.contractAddress, finalABI as any, signer)
}