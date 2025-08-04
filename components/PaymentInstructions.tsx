"use client";
import { useState } from 'react';

interface PaymentInstructionsProps {
  serviceName: string;
  serviceRate: number;
  eventDuration: number;
  clientName: string;
  bookingReference?: string;
}

const PaymentInstructions = ({ 
  serviceName, 
  serviceRate, 
  eventDuration, 
  clientName,
  bookingReference 
}: PaymentInstructionsProps) => {
  const [paymentMethod, setPaymentMethod] = useState<'payid' | 'bank' | 'stripe'>('payid');
  const [copiedField, setCopiedField] = useState<string>('');

  const totalAmount = serviceRate * eventDuration;
  const reference = bookingReference || `FE-${Date.now().toString(36).toUpperCase()}`;

  // Business payment details from environment
  const paymentDetails = {
    payid: process.env.NEXT_PUBLIC_BUSINESS_PAYID || 'annaivky@gmail.com',
    bsb: process.env.NEXT_PUBLIC_BUSINESS_BSB || '06 2692',
    account: process.env.NEXT_PUBLIC_BUSINESS_ACCOUNT || '47062803',
    businessName: process.env.NEXT_PUBLIC_BUSINESS_NAME || 'Flavor Entertainers'
  };

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(''), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const CopyButton = ({ text, field, label }: { text: string; field: string; label: string }) => (
    <button
      onClick={() => copyToClipboard(text, field)}
      style={{
        background: copiedField === field ? 'var(--success)' : 'var(--primary)',
        color: 'white',
        border: 'none',
        padding: '0.5rem 1rem',
        borderRadius: '4px',
        fontSize: '0.8rem',
        cursor: 'pointer',
        marginLeft: '0.5rem',
        transition: 'all 0.3s ease'
      }}
    >
      {copiedField === field ? '✓ Copied!' : `Copy ${label}`}
    </button>
  );

  return (
    <div className="card" style={{ maxWidth: '600px', margin: '2rem auto' }}>
      <h3 className="card-title">💳 Payment Instructions</h3>

      {/* Booking Summary */}
      <div style={{
        background: 'rgba(249, 115, 22, 0.1)',
        border: '1px solid rgba(249, 115, 22, 0.3)',
        borderRadius: '8px',
        padding: '1.5rem',
        marginBottom: '2rem'
      }}>
        <h4 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>Booking Summary</h4>
        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <strong>Service:</strong> {serviceName}
          </div>
          <div>
            <strong>Client:</strong> {clientName}
          </div>
          <div>
            <strong>Duration:</strong> {eventDuration} hour{eventDuration > 1 ? 's' : ''}
          </div>
          <div>
            <strong>Rate:</strong> ${serviceRate}/hour
          </div>
        </div>
        <hr style={{ margin: '1rem 0', border: 'none', borderTop: '1px solid rgba(249, 115, 22, 0.3)' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: '600' }}>
            <strong>Total Amount: ${totalAmount}</strong>
          </div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Reference: <strong>{reference}</strong>
          </div>
        </div>
      </div>

      {/* Payment Method Selection */}
      <div style={{ marginBottom: '2rem' }}>
        <h4 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>Choose Payment Method</h4>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
            <input
              type="radio"
              name="paymentMethod"
              value="payid"
              checked={paymentMethod === 'payid'}
              onChange={(e) => setPaymentMethod(e.target.value as 'payid')}
            />
            <span style={{ fontWeight: paymentMethod === 'payid' ? '600' : 'normal' }}>
              PayID (Recommended)
            </span>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
            <input
              type="radio"
              name="paymentMethod"
              value="bank"
              checked={paymentMethod === 'bank'}
              onChange={(e) => setPaymentMethod(e.target.value as 'bank')}
            />
            <span style={{ fontWeight: paymentMethod === 'bank' ? '600' : 'normal' }}>
              Bank Transfer
            </span>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
            <input
              type="radio"
              name="paymentMethod"
              value="stripe"
              checked={paymentMethod === 'stripe'}
              onChange={(e) => setPaymentMethod(e.target.value as 'stripe')}
            />
            <span style={{ fontWeight: paymentMethod === 'stripe' ? '600' : 'normal' }}>
              Credit Card (Coming Soon)
            </span>
          </label>
        </div>
      </div>

      {/* PayID Instructions */}
      {paymentMethod === 'payid' && (
        <div style={{
          background: 'rgba(16, 185, 129, 0.1)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          borderRadius: '8px',
          padding: '1.5rem'
        }}>
          <h4 style={{ color: 'var(--success)', marginBottom: '1rem', display: 'flex', alignItems: 'center' }}>
            📱 PayID Payment (Instant & Secure)
          </h4>
          
          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              padding: '1rem',
              background: 'white',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              marginBottom: '0.5rem'
            }}>
              <div>
                <strong>PayID:</strong>
                <div style={{ fontSize: '1.1rem', color: 'var(--primary)' }}>
                  {paymentDetails.payid}
                </div>
              </div>
              <CopyButton text={paymentDetails.payid} field="payid" label="PayID" />
            </div>

            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              padding: '1rem',
              background: 'white',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              marginBottom: '0.5rem'
            }}>
              <div>
                <strong>Amount:</strong>
                <div style={{ fontSize: '1.2rem', color: 'var(--success)', fontWeight: '600' }}>
                  ${totalAmount}
                </div>
              </div>
              <CopyButton text={totalAmount.toString()} field="amount" label="Amount" />
            </div>

            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              padding: '1rem',
              background: 'white',
              border: '1px solid var(--border)',
              borderRadius: '6px'
            }}>
              <div>
                <strong>Reference:</strong>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  {reference}
                </div>
              </div>
              <CopyButton text={reference} field="reference" label="Reference" />
            </div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <h5 style={{ color: 'var(--success)', marginBottom: '0.5rem' }}>PayID Steps:</h5>
            <ol style={{ paddingLeft: '1.5rem', color: 'var(--text-secondary)' }}>
              <li>Open your banking app</li>
              <li>Select "Pay Someone" or "PayID"</li>
              <li>Enter the PayID: <strong>{paymentDetails.payid}</strong></li>
              <li>Enter amount: <strong>${totalAmount}</strong></li>
              <li>Enter reference: <strong>{reference}</strong></li>
              <li>Confirm and send payment</li>
            </ol>
          </div>

          <div style={{
            background: 'rgba(16, 185, 129, 0.1)',
            padding: '0.75rem',
            borderRadius: '4px',
            fontSize: '0.9rem'
          }}>
            <strong>✅ PayID Benefits:</strong> Instant transfer, no fees, secure, uses your existing banking app
          </div>
        </div>
      )}

      {/* Bank Transfer Instructions */}
      {paymentMethod === 'bank' && (
        <div style={{
          background: 'rgba(59, 130, 246, 0.1)',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          borderRadius: '8px',
          padding: '1.5rem'
        }}>
          <h4 style={{ color: '#3b82f6', marginBottom: '1rem', display: 'flex', alignItems: 'center' }}>
            🏦 Bank Transfer Details
          </h4>

          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              padding: '1rem',
              background: 'white',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              marginBottom: '0.5rem'
            }}>
              <div>
                <strong>Account Name:</strong>
                <div style={{ fontSize: '1rem', color: '#3b82f6' }}>
                  {paymentDetails.businessName}
                </div>
              </div>
              <CopyButton text={paymentDetails.businessName} field="accountName" label="Name" />
            </div>

            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              padding: '1rem',
              background: 'white',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              marginBottom: '0.5rem'
            }}>
              <div>
                <strong>BSB:</strong>
                <div style={{ fontSize: '1.1rem', color: '#3b82f6', letterSpacing: '1px' }}>
                  {paymentDetails.bsb}
                </div>
              </div>
              <CopyButton text={paymentDetails.bsb.replace(/\s/g, '')} field="bsb" label="BSB" />
            </div>

            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              padding: '1rem',
              background: 'white',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              marginBottom: '0.5rem'
            }}>
              <div>
                <strong>Account Number:</strong>
                <div style={{ fontSize: '1.1rem', color: '#3b82f6', letterSpacing: '1px' }}>
                  {paymentDetails.account}
                </div>
              </div>
              <CopyButton text={paymentDetails.account} field="account" label="Account" />
            </div>

            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              padding: '1rem',
              background: 'white',
              border: '1px solid var(--border)',
              borderRadius: '6px',
              marginBottom: '0.5rem'
            }}>
              <div>
                <strong>Amount:</strong>
                <div style={{ fontSize: '1.2rem', color: 'var(--success)', fontWeight: '600' }}>
                  ${totalAmount}
                </div>
              </div>
              <CopyButton text={totalAmount.toString()} field="bankAmount" label="Amount" />
            </div>

            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              padding: '1rem',
              background: 'white',
              border: '1px solid var(--border)',
              borderRadius: '6px'
            }}>
              <div>
                <strong>Reference:</strong>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  {reference}
                </div>
              </div>
              <CopyButton text={reference} field="bankReference" label="Reference" />
            </div>
          </div>

          <div style={{
            background: 'rgba(59, 130, 246, 0.1)',
            padding: '0.75rem',
            borderRadius: '4px',
            fontSize: '0.9rem'
          }}>
            <strong>⏱️ Bank Transfer:</strong> May take 1-2 business days to process. Please include the reference number.
          </div>
        </div>
      )}

      {/* Credit Card (Coming Soon) */}
      {paymentMethod === 'stripe' && (
        <div style={{
          background: 'rgba(107, 114, 128, 0.1)',
          border: '1px solid rgba(107, 114, 128, 0.3)',
          borderRadius: '8px',
          padding: '1.5rem',
          textAlign: 'center'
        }}>
          <h4 style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>💳 Credit Card Payment</h4>
          <p style={{ color: 'var(--text-muted)' }}>
            Online credit card payments will be available soon. 
            Please use PayID or Bank Transfer for now.
          </p>
          <div style={{
            background: 'rgba(249, 115, 22, 0.1)',
            padding: '0.75rem',
            borderRadius: '4px',
            fontSize: '0.9rem',
            marginTop: '1rem'
          }}>
            <strong>Recommended:</strong> Use PayID for instant payments
          </div>
        </div>
      )}

      {/* Important Notes */}
      <div style={{
        background: 'rgba(245, 158, 11, 0.1)',
        border: '1px solid rgba(245, 158, 11, 0.3)',
        borderRadius: '8px',
        padding: '1.5rem',
        marginTop: '2rem'
      }}>
        <h4 style={{ color: '#f59e0b', marginBottom: '1rem' }}>📋 Important Payment Notes</h4>
        <ul style={{ paddingLeft: '1.5rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
          <li><strong>Payment must be completed before vetting approval</strong></li>
          <li>Include the reference number <strong>{reference}</strong> with your payment</li>
          <li>Keep your payment receipt - you'll need to upload it in the booking form</li>
          <li>Payments are processed within 24 hours on business days</li>
          <li>Full refund available if vetting application is declined</li>
          <li>For payment issues, contact: admin@flavorentertainers.com.au</li>
        </ul>
      </div>

      {/* Next Steps */}
      <div style={{
        background: 'var(--bg-tertiary)',
        padding: '1.5rem',
        borderRadius: '8px',
        marginTop: '2rem',
        textAlign: 'center'
      }}>
        <h4 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>🎯 Next Steps</h4>
        <ol style={{ textAlign: 'left', paddingLeft: '1.5rem', color: 'var(--text-secondary)' }}>
          <li>Complete payment using your preferred method above</li>
          <li>Save/screenshot your payment receipt</li>
          <li>Return to the booking form and upload your receipt</li>
          <li>Complete the remaining steps in the booking process</li>
          <li>Wait for admin approval (usually within 24 hours)</li>
        </ol>
      </div>
    </div>
  );
};

export default PaymentInstructions;