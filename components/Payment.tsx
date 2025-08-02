
'use client';

import { supabase } from '@/lib/supabase';
import { useState, useTransition } from 'react';

interface PaymentProps {
  bookingId: string;
  rate: number;
}

const Payment = ({ bookingId, rate }: PaymentProps) => {
  const [receipt, setReceipt] = useState<File | null>(null);
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');

  const depositAmount = (rate * 0.15).toFixed(2);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setReceipt(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!receipt) return;

    setStatus('uploading');
    startTransition(async () => {
      try {
        const { error } = await supabase.functions.invoke('payid-webhook', {
          body: JSON.stringify({
            bookingId,
            file: await receipt.arrayBuffer(),
            fileName: receipt.name,
            fileType: receipt.type,
          }),
        });

        if (error) {
          throw error;
        }

        setStatus('success');
      } catch (error) {
        console.error('Error uploading receipt:', error);
        setStatus('error');
      }
    });
  };

  if (status === 'success') {
    return (
      <div className="text-center text-white">
        <h2 className="text-2xl font-bold mb-4">Payment Submitted!</h2>
        <p>Your payment receipt has been uploaded and is being verified. Thank you!</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-lg shadow-lg p-8">
      <h2 className="text-3xl font-bold text-white text-center mb-6">Complete Your Booking</h2>
      <div className="text-center text-white mb-8">
        <p className="text-lg">Please pay the 15% deposit of</p>
        <p className="text-5xl font-bold text-secondary my-2">${depositAmount}</p>
        <p className="text-lg">to the following PayID:</p>
        <p className="text-2xl font-mono bg-gray-700 rounded-md px-4 py-2 inline-block my-2">contact@flavorentertainers.com.au</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="mt-6">
          <label htmlFor="receiptUpload" className="block text-white mb-2 font-bold">Upload Payment Receipt</label>
          <p className="text-sm text-gray-400 mb-2">Please upload a screenshot of your payment confirmation.</p>
          <input
            type="file"
            id="receiptUpload"
            name="receiptUpload"
            accept="image/*"
            className="bg-gray-700 text-white p-3 rounded-lg w-full"
            onChange={handleFileChange}
            required
          />
        </div>
        <div className="mt-8 text-center">
          <button
            type="submit"
            className="bg-secondary text-white font-bold py-3 px-8 rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50"
            disabled={isPending || !receipt}
          >
            {isPending ? 'Uploading...' : 'Confirm Payment'}
          </button>
        </div>
        {status === 'error' && (
          <p className="text-red-500 text-center mt-4">There was an error uploading your receipt. Please try again.</p>
        )}
      </form>
    </div>
  );
};

export default Payment;
