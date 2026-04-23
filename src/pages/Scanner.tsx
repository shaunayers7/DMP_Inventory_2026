import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Html5Qrcode } from 'html5-qrcode'
import { ScanLine, AlertCircle } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/Button'

type ScanState = 'idle' | 'scanning' | 'found' | 'not_found' | 'error'

export default function Scanner() {
  const navigate = useNavigate()
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const [state, setState] = useState<ScanState>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [scannedValue, setScannedValue] = useState('')

  async function startScanner() {
    setState('scanning')
    setErrorMsg('')

    const html5QrCode = new Html5Qrcode('qr-reader')
    scannerRef.current = html5QrCode

    try {
      await html5QrCode.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        async (decodedText) => {
          await html5QrCode.stop()
          const rollNumber = decodedText.trim().toUpperCase()
          setScannedValue(rollNumber)

          // Look up in DB
          const { data, error } = await supabase
            .from('filaments')
            .select('roll_number')
            .eq('roll_number', rollNumber)
            .maybeSingle()

          if (error || !data) {
            setState('not_found')
          } else {
            setState('found')
            setTimeout(() => navigate(`/spool/${encodeURIComponent(rollNumber)}`), 500)
          }
        },
        () => { /* ignore per-frame errors */ }
      )
    } catch (err) {
      setState('error')
      setErrorMsg(err instanceof Error ? err.message : 'Camera error')
    }
  }

  async function stopScanner() {
    if (scannerRef.current) {
      try { await scannerRef.current.stop() } catch { /* already stopped */ }
      scannerRef.current = null
    }
    setState('idle')
  }

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {})
      }
    }
  }, [])

  return (
    <div className="flex flex-col items-center p-4 max-w-md mx-auto">
      <h1 className="text-xl font-bold mb-6">Scan QR Code</h1>

      {/* Camera viewfinder */}
      <div className="w-full aspect-square bg-slate-900 rounded-2xl overflow-hidden border border-slate-700 relative mb-6">
        <div id="qr-reader" className="w-full h-full" />
        {state === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-500">
            <ScanLine size={48} className="opacity-40" />
            <p className="text-sm">Camera will open here</p>
          </div>
        )}
        {state === 'found' && (
          <div className="absolute inset-0 flex items-center justify-center bg-green-900/80 rounded-2xl">
            <p className="text-green-300 font-semibold text-lg">Found! Redirecting…</p>
          </div>
        )}
      </div>

      {/* Controls */}
      {state === 'idle' || state === 'not_found' || state === 'error' ? (
        <Button className="w-full" size="lg" onClick={startScanner}>
          <ScanLine size={20} /> Start Camera
        </Button>
      ) : state === 'scanning' ? (
        <Button variant="secondary" className="w-full" size="lg" onClick={stopScanner}>
          Stop
        </Button>
      ) : null}

      {/* Not found */}
      {state === 'not_found' && (
        <div className="mt-4 flex items-start gap-2 bg-yellow-950 border border-yellow-700 rounded-xl p-4 w-full">
          <AlertCircle size={18} className="text-yellow-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-yellow-300 font-medium text-sm">Roll not found</p>
            <p className="text-yellow-400/70 text-xs mt-0.5">
              Scanned: <span className="font-mono">{scannedValue}</span>
            </p>
            <p className="text-yellow-400/70 text-xs mt-0.5">
              Check that the QR label is correct, or add this spool first.
            </p>
          </div>
        </div>
      )}

      {/* Error */}
      {state === 'error' && (
        <div className="mt-4 flex items-start gap-2 bg-red-950 border border-red-700 rounded-xl p-4 w-full">
          <AlertCircle size={18} className="text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-red-300 font-medium text-sm">Camera error</p>
            <p className="text-red-400/70 text-xs mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      <p className="mt-6 text-xs text-slate-500 text-center">
        Point the camera at the QR label on the spool. Make sure the QR code is clearly visible and well-lit.
      </p>
    </div>
  )
}
