import { useState } from 'react'
import { useGame } from '../context/GameContext'

function formatCompactCurrency(value: number) {
  const amount = Number(value || 0)
  const full = amount.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  if (Math.abs(amount) >= 100000 || full.length > 13) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      notation: 'compact',
      minimumFractionDigits: 1,
      maximumFractionDigits: 2,
    }).format(amount)
  }
  return full
}

// Temporarily hidden; withdrawals happen in the end-of-month reconciliation popup
const SHOW_MANUAL_WITHDRAWAL = false

export default function Bank() {
  const { state, dispatch } = useGame()
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [withdrawError, setWithdrawError] = useState('')
  const [withdrawSuccess, setWithdrawSuccess] = useState('')
  const [confirmWithdrawal, setConfirmWithdrawal] = useState<number | null>(null)

  const handleWithdraw = () => {
    setWithdrawError('')
    setWithdrawSuccess('')
    const amount = parseFloat(withdrawAmount)
    if (isNaN(amount) || amount <= 0) {
      setWithdrawError('Enter a valid amount greater than $0.')
      return
    }
    
    // Calculate month-start savings to validate against original balance
    let newLedger = Array.isArray(state.ledger) ? [...state.ledger] : []
    const existingWithdrawalIndex = newLedger.findIndex((tx: any) => 
      String(tx?.desc || '').toLowerCase() === 'bank withdrawal'
    )
    
    let monthStartSavings = state.savings
    if (existingWithdrawalIndex !== -1) {
      monthStartSavings = Math.round((monthStartSavings + newLedger[existingWithdrawalIndex].amt) * 100) / 100
    }
    
    if (amount > monthStartSavings) {
      setWithdrawError(`Insufficient savings. Available: $${monthStartSavings.toFixed(2)}`)
      return
    }
    setConfirmWithdrawal(amount)
  }

  const handleConfirmWithdrawal = (amount: number) => {
    let newLedger = Array.isArray(state.ledger) ? [...state.ledger] : []
    
    // Find the existing withdrawal entry
    const existingWithdrawalIndex = newLedger.findIndex((tx: any) => 
      String(tx?.desc || '').toLowerCase() === 'bank withdrawal'
    )
    
    // Calculate original month-start savings by accounting for all ledger entries except the withdrawal
    let originalMonthSavings = state.savings
    if (existingWithdrawalIndex !== -1) {
      // Add back the existing withdrawal amount to get original month start
      originalMonthSavings = Math.round((originalMonthSavings + newLedger[existingWithdrawalIndex].amt) * 100) / 100
    }
    
    // Calculate original month-start checking from previous balance entry
    let originalMonthCheck = state.check
    if (existingWithdrawalIndex !== -1) {
      // Subtract the existing withdrawal amount to get original month start
      originalMonthCheck = Math.round((originalMonthCheck - newLedger[existingWithdrawalIndex].amt) * 100) / 100
    }
    
    // Apply the new withdrawal to the original month start values
    const finalSavings = Math.round((originalMonthSavings - amount) * 100) / 100
    const finalCheck = Math.round((originalMonthCheck + amount) * 100) / 100
    
    const previousBalanceIndex = newLedger.findIndex((tx: any) => 
      String(tx?.desc || '').toLowerCase().includes('previous balance')
    )
    
    if (existingWithdrawalIndex !== -1) {
      // Update existing withdrawal entry
      newLedger[existingWithdrawalIndex] = {
        ...newLedger[existingWithdrawalIndex],
        amt: amount,
        bal: finalCheck,
        details: [`Withdrew $${amount.toFixed(2)} from savings account to checking account.`]
      }
      setWithdrawSuccess(`Withdrawal updated to $${amount.toFixed(2)} in ledger.`)
    } else {
      // Create new withdrawal entry
      const newLedgerEntry = {
        id: (newLedger.length > 0 
          ? Math.max(...newLedger.map((tx: any) => tx.id || 0)) 
          : 0) + 1,
        desc: 'Bank Withdrawal',
        type: 'inc',
        amt: amount,
        bal: finalCheck,
        done: true,
        details: [`Withdrew $${amount.toFixed(2)} from savings account to checking account.`]
      }
      
      if (previousBalanceIndex !== -1) {
        // Insert after the previous balance entry
        newLedger.splice(previousBalanceIndex + 1, 0, newLedgerEntry)
      } else {
        // If no previous balance found, append to end
        newLedger.push(newLedgerEntry)
      }
      
      setWithdrawSuccess(`$${amount.toFixed(2)} transferred to checking. Added to ledger as verified.`)
    }
    
    dispatch({
      type: 'SET_STATE',
      payload: {
        savings: finalSavings,
        check: finalCheck,
        ledger: newLedger
      }
    })
    setWithdrawAmount('')
    setConfirmWithdrawal(null)
  }

  return (
    <div className="space-y-6">
      <div className="glass p-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Bank</h2>
        <p className="text-sm text-slate-600">Manage your cash flow, transfer funds, and keep your accounts healthy month to month.</p>
      </div>

      <div className="glass p-6">
        <h3 className="font-bold text-lg mb-4">🏧 Withdraw from Savings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <p className="text-[10px] font-bold uppercase text-slate-500 mb-1">Savings Balance</p>
            <p title={Number(state.savings || 0).toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 })} className="block text-[clamp(1rem,2.5vw,1.45rem)] font-bold text-blue-600 tabular-nums whitespace-nowrap overflow-hidden text-ellipsis">{formatCompactCurrency(Number(state.savings || 0))}</p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <p className="text-[10px] font-bold uppercase text-slate-500 mb-1">Checking Balance</p>
            <p title={Number(state.check || 0).toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 })} className="block text-[clamp(1rem,2.5vw,1.45rem)] font-bold text-slate-800 tabular-nums whitespace-nowrap overflow-hidden text-ellipsis">{formatCompactCurrency(Number(state.check || 0))}</p>
          </div>
        </div>
        {SHOW_MANUAL_WITHDRAWAL && (
        <div className="flex gap-3 items-start">
          <div className="flex-1">
            <label className="block text-xs font-bold text-slate-600 mb-1">Amount to Withdraw</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={withdrawAmount}
              onChange={e => { setWithdrawAmount(e.target.value); setWithdrawError(''); setWithdrawSuccess('') }}
              placeholder="0.00"
              className="w-full p-3 border rounded-xl font-bold text-slate-800"
            />
          </div>
          <button
            onClick={handleWithdraw}
            className="mt-6 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors"
          >
            Withdraw
          </button>
        </div>
        )}
        {withdrawError && <p className="mt-2 text-sm text-rose-600 font-semibold">{withdrawError}</p>}
        {withdrawSuccess && <p className="mt-2 text-sm text-emerald-600 font-semibold">✓ {withdrawSuccess}</p>}
        <p className="mt-3 text-xs text-slate-400">{SHOW_MANUAL_WITHDRAWAL ? 'Transfers funds from your savings account into checking immediately.' : 'Savings withdrawals are made during the end-of-month reconciliation.'}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass p-4">
          <p className="text-[10px] font-bold uppercase text-slate-500 mb-1">Checking</p>
          <p title={Number(state.check || 0).toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 })} className="block text-[clamp(1rem,2.3vw,1.4rem)] font-bold text-slate-800 tabular-nums whitespace-nowrap overflow-hidden text-ellipsis">{formatCompactCurrency(Number(state.check || 0))}</p>
        </div>
        <div className="glass p-4">
          <p className="text-[10px] font-bold uppercase text-slate-500 mb-1">Savings</p>
          <p title={Number(state.savings || 0).toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 })} className="block text-[clamp(1rem,2.3vw,1.4rem)] font-bold text-blue-600 tabular-nums whitespace-nowrap overflow-hidden text-ellipsis">{formatCompactCurrency(Number(state.savings || 0))}</p>
        </div>
        <div className="glass p-4">
          <p className="text-[10px] font-bold uppercase text-slate-500 mb-1">Debt</p>
          <p title={Number(state.debt || 0).toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 })} className="block text-[clamp(1rem,2.3vw,1.4rem)] font-bold text-rose-600 tabular-nums whitespace-nowrap overflow-hidden text-ellipsis">{formatCompactCurrency(Number(state.debt || 0))}</p>
        </div>
      </div>

      <div className="glass p-6 space-y-4">
        <h3 className="font-bold text-lg">Monthly Banking Health</h3>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-700">
          Total liquid funds: <span title={(Number(state.check || 0) + Number(state.savings || 0)).toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 })} className="font-bold tabular-nums">{formatCompactCurrency(Number(state.check || 0) + Number(state.savings || 0))}</span>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-700">
          Net cash after debt: <span title={(Number(state.check || 0) + Number(state.savings || 0) - Number(state.debt || 0)).toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 })} className="font-bold tabular-nums">{formatCompactCurrency(Number(state.check || 0) + Number(state.savings || 0) - Number(state.debt || 0))}</span>
        </div>
      </div>

      <div className="glass p-6">
        <h3 className="font-bold text-lg mb-2">Profile Comparison Moved</h3>
        <p className="text-sm text-slate-600">Detailed player comparison, lane badges, and the filterable leaderboard now live in Profile Studio.</p>
      </div>

      {/* Withdrawal Confirmation Modal */}
      {confirmWithdrawal !== null && (() => {
        // Calculate month-start balances (same logic as handleConfirmWithdrawal)
        let newLedger = Array.isArray(state.ledger) ? [...state.ledger] : []
        const existingWithdrawalIndex = newLedger.findIndex((tx: any) => 
          String(tx?.desc || '').toLowerCase() === 'bank withdrawal'
        )
        
        let originalMonthSavings = state.savings
        let originalMonthCheck = state.check
        
        if (existingWithdrawalIndex !== -1) {
          originalMonthSavings = Math.round((originalMonthSavings + newLedger[existingWithdrawalIndex].amt) * 100) / 100
          originalMonthCheck = Math.round((originalMonthCheck - newLedger[existingWithdrawalIndex].amt) * 100) / 100
        }
        
        const previewSavings = Math.round((originalMonthSavings - confirmWithdrawal) * 100) / 100
        const previewCheck = Math.round((originalMonthCheck + confirmWithdrawal) * 100) / 100
        
        return (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-lg p-6 max-w-sm mx-4">
              <h3 className="text-lg font-bold text-slate-800 mb-2">Confirm Bank Withdrawal</h3>
              <p className="text-sm text-slate-600 mb-4">
                You are about to withdraw <span className="font-bold text-blue-600">${confirmWithdrawal.toFixed(2)}</span> from your savings account.
              </p>
              <p className="text-sm text-slate-600 mb-4">
                This withdrawal will be added to your ledger as a verified transaction. It will appear with your other transactions for this month.
              </p>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 mb-4">
                <p className="text-xs font-bold text-slate-500 uppercase mb-1">Summary</p>
                <div className="text-sm space-y-1 text-slate-700">
                  <p>Savings After: <span className="font-bold">${previewSavings.toFixed(2)}</span></p>
                  <p>Checking After: <span className="font-bold">${previewCheck.toFixed(2)}</span></p>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmWithdrawal(null)}
                  className="flex-1 px-4 py-2 bg-slate-200 text-slate-800 rounded-lg font-semibold hover:bg-slate-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleConfirmWithdrawal(confirmWithdrawal)}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
                >
                  Confirm Withdrawal
                </button>
              </div>
            </div>
          </div>
        )
      })()}
    </div>
  )
}
