"use client";
import { useState, useRef } from 'react';
import { supabase } from '../src/lib/supabase';
import { allServices, formatServicePrice } from '../src/data/services';
import { BookingNotificationSystem } from './BookingNotificationHandler';

interface BookingFormData {
  // Step 1: Performer & Service
  performerId: string;
  performerName: string;
  serviceId: string;
  serviceName: string;
  serviceRate: number;
  
  // Step 2: Event Details
  eventDate: string;
  eventTime: string;
  eventAddress: string;
  eventDuration: number;
  specialRequests: string;
  
  // Step 3: Client Details
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  clientAge: string;
  
  // Step 4: ID Upload
  idDocumentType: string;
  idDocumentFile: File | null;
  
  // Step 5: Payment & Terms
  paymentType: string;
  paymentReceiptFile: File | null;
  stripePaymentUrl: string;
  termsAccepted: boolean;
  ageConfirmed: boolean;
}

interface BookingFormProps {
  performers: any[];
  onSubmitSuccess: () => void;
  preselectedPerformer?: string;
}

const BookingForm = ({ performers, onSubmitSuccess, preselectedPerformer }: BookingFormProps) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [blacklistWarning, setBlacklistWarning] = useState('');
  
  const idFileRef = useRef<HTMLInputElement>(null);
  const receiptFileRef = useRef<HTMLInputElement>(null);
  
  // Get preselected performer data
  const preselectedPerformerData = preselectedPerformer 
    ? performers.find(p => p.id === preselectedPerformer)
    : null;
  
  const [formData, setFormData] = useState<BookingFormData>({
    performerId: preselectedPerformer || '',
    performerName: preselectedPerformerData?.name || '',
    serviceId: '',
    serviceName: '',
    serviceRate: preselectedPerformerData?.rate || 0,
    eventDate: '',
    eventTime: '',
    eventAddress: '',
    eventDuration: 1,
    specialRequests: '',
    clientName: '',
    clientEmail: '',
    clientPhone: '',
    clientAge: '',
    idDocumentType: '',
    idDocumentFile: null,
    paymentType: 'payid',
    paymentReceiptFile: null,
    stripePaymentUrl: '',
    termsAccepted: false,
    ageConfirmed: false
  });

  const updateFormData = (field: keyof BookingFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateStep = (step: number): boolean => {
    setError('');
    
    switch (step) {
      case 1:
        if (!formData.performerId || !formData.serviceId) {
          setError('Please select both a performer and service');
          return false;
        }
        break;
      case 2:
        if (!formData.eventDate || !formData.eventTime || !formData.eventAddress) {
          setError('Please fill in all event details');
          return false;
        }
        // Check if date is in the future
        const eventDateTime = new Date(`${formData.eventDate}T${formData.eventTime}`);
        if (eventDateTime <= new Date()) {
          setError('Event date must be in the future');
          return false;
        }
        break;
      case 3:
        if (!formData.clientName || !formData.clientEmail || !formData.clientPhone || !formData.clientAge) {
          setError('Please fill in all client details');
          return false;
        }
        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.clientEmail)) {
          setError('Please enter a valid email address');
          return false;
        }
        // Age validation
        const age = parseInt(formData.clientAge);
        if (age < 18) {
          setError('You must be 18 or older to book our services');
          return false;
        }
        break;
      case 4:
        if (!formData.idDocumentType || !formData.idDocumentFile) {
          setError('Please select ID type and upload your ID document');
          return false;
        }
        break;
      case 5:
        if (!formData.termsAccepted || !formData.ageConfirmed) {
          setError('Please accept all terms and confirm your age');
          return false;
        }
        if (formData.paymentType === 'payid' && !formData.paymentReceiptFile) {
          setError('Please upload your PayID receipt');
          return false;
        }
        break;
    }
    return true;
  };

  const checkBlacklist = async (email: string, phone: string) => {
    try {
      const { data, error } = await supabase
        .from('blacklist')
        .select('*')
        .eq('status', 'active')
        .or(`email.eq.${email},phone.eq.${phone}`);
      
      if (error) throw error;
      
      if (data && data.length > 0) {
        const blacklistEntry = data[0];
        setBlacklistWarning(
          `⚠️ BOOKING BLOCKED: This client appears on our do-not-serve registry. ` +
          `Reason: ${blacklistEntry.reason}. Please contact admin if you believe this is an error.`
        );
        return true;
      }
      return false;
    } catch (error) {
      console.error('Blacklist check failed:', error);
      return false;
    }
  };

  const uploadFile = async (file: File, bucket: string, path: string): Promise<string> => {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) throw error;

    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(path);

    return urlData.publicUrl;
  };

  const nextStep = async () => {
    if (!validateStep(currentStep)) return;
    
    // Special blacklist check on step 3 (client details)
    if (currentStep === 3) {
      const isBlacklisted = await checkBlacklist(formData.clientEmail, formData.clientPhone);
      if (isBlacklisted) return;
    }
    
    setCurrentStep(prev => prev + 1);
  };

  const prevStep = () => {
    setCurrentStep(prev => prev - 1);
    setError('');
    setBlacklistWarning('');
  };

  const submitVettingApplication = async () => {
    if (!validateStep(5)) return;
    
    setIsSubmitting(true);
    try {
      // Check blacklist one more time
      const isBlacklisted = await checkBlacklist(formData.clientEmail, formData.clientPhone);
      if (isBlacklisted) {
        setIsSubmitting(false);
        return;
      }

      // Upload ID document
      const idFileName = `${Date.now()}-${formData.clientEmail}-id.${formData.idDocumentFile!.name.split('.').pop()}`;
      const idDocumentUrl = await uploadFile(formData.idDocumentFile!, 'vetting_documents', idFileName);

      // Upload payment receipt if provided
      let paymentReceiptUrl = '';
      if (formData.paymentReceiptFile) {
        const receiptFileName = `${Date.now()}-${formData.clientEmail}-receipt.${formData.paymentReceiptFile.name.split('.').pop()}`;
        paymentReceiptUrl = await uploadFile(formData.paymentReceiptFile, 'payment_receipts', receiptFileName);
      }

      // Create ID hash for duplicate detection
      const idHash = btoa(`${formData.clientName}-${formData.clientEmail}-${formData.idDocumentType}`);

      // Submit vetting application
      const { data, error } = await supabase
        .from('vetting_applications')
        .insert({
          submitted_name: formData.clientName,
          submitted_email: formData.clientEmail,
          submitted_phone: formData.clientPhone,
          date_of_birth: new Date(new Date().getFullYear() - parseInt(formData.clientAge), 0, 1).toISOString().split('T')[0],
          id_document_type: formData.idDocumentType,
          id_document_url: idDocumentUrl,
          id_document_hash: idHash,
          performer_id: formData.performerId,
          service_requested: formData.serviceId,
          event_date: `${formData.eventDate}T${formData.eventTime}`,
          event_address: formData.eventAddress,
          payment_type: formData.paymentType,
          payment_receipt_url: paymentReceiptUrl,
          submission_ip: '0.0.0.0', // Will be populated by trigger
          age_verified: true,
          terms_accepted: true,
          terms_accepted_date: new Date().toISOString(),
          status: 'pending',
          priority: 'normal'
        })
        .select()
        .single();

      if (error) throw error;

      // Send comprehensive notifications using the notification system
      await BookingNotificationSystem.notifyNewVettingApplication({
        id: data.id,
        clientName: formData.clientName,
        clientEmail: formData.clientEmail,
        clientPhone: formData.clientPhone,
        performerId: formData.performerId,
        performerName: formData.performerName,
        serviceName: formData.serviceName,
        eventDate: `${formData.eventDate}T${formData.eventTime}`,
        clientId: data.client_id || 'temp-client-id'
      });

      // Process notifications immediately
      setTimeout(() => {
        BookingNotificationSystem.processAllNotifications();
      }, 1000);

      onSubmitSuccess();
      
    } catch (error) {
      console.error('Submission failed:', error);
      setError('Failed to submit application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <h3 className="card-title">Select Performer & Service</h3>
            
            {/* Performer Selection */}
            <div className="form-group">
              <label className="form-label">Choose Performer</label>
              {preselectedPerformer ? (
                <div style={{
                  padding: '1rem',
                  background: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem'
                }}>
                  <div style={{
                    width: '3rem',
                    height: '3rem',
                    background: 'linear-gradient(135deg, #10b981, #059669)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '1.2rem'
                  }}>
                    ✓
                  </div>
                  <div>
                    <div style={{ fontWeight: '600', color: 'var(--success)' }}>
                      {formData.performerName} Selected
                    </div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      {preselectedPerformerData?.location} • ${preselectedPerformerData?.rate}/hr
                    </div>
                  </div>
                </div>
              ) : (
                <select 
                  className="form-select"
                  value={formData.performerId}
                  onChange={(e) => {
                    const performer = performers.find(p => p.id === e.target.value);
                    updateFormData('performerId', e.target.value);
                    updateFormData('performerName', performer?.name || '');
                  }}
                >
                  <option value="">Select a performer...</option>
                  {performers.filter(p => p.status === 'available').map(performer => (
                    <option key={performer.id} value={performer.id}>
                      {performer.name} - {performer.location}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Service Selection */}
            <div className="form-group">
              <label className="form-label">Choose Service</label>
              <select 
                className="form-select"
                value={formData.serviceId}
                onChange={(e) => {
                  const service = allServices.flatMap(cat => cat.services).find(s => s.id === e.target.value);
                  updateFormData('serviceId', e.target.value);
                  updateFormData('serviceName', service?.name || '');
                  updateFormData('serviceRate', service?.rate || 0);
                }}
              >
                <option value="">Select a service...</option>
                {allServices.map(category => (
                  <optgroup key={category.category} label={category.category}>
                    {category.services.map(service => (
                      <option key={service.id} value={service.id}>
                        {service.name} - {formatServicePrice(service)}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            {formData.serviceName && (
              <div className="card" style={{ background: 'rgba(249, 115, 22, 0.1)' }}>
                <h4 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>Selected Service</h4>
                <p><strong>{formData.serviceName}</strong></p>
                <p>Rate: {formatServicePrice({ rate: formData.serviceRate, unit: 'hour' } as any)}</p>
              </div>
            )}
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <h3 className="card-title">Event Details</h3>
            
            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Event Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={formData.eventDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => updateFormData('eventDate', e.target.value)}
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Event Time</label>
                <input
                  type="time"
                  className="form-input"
                  value={formData.eventTime}
                  onChange={(e) => updateFormData('eventTime', e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Event Address</label>
              <textarea
                className="form-textarea"
                rows={3}
                value={formData.eventAddress}
                onChange={(e) => updateFormData('eventAddress', e.target.value)}
                placeholder="Full address including suburb and postcode"
              />
              <small style={{ color: 'var(--text-muted)' }}>
                ⚠️ Address will be verified for safety. Only Western Australia locations accepted.
              </small>
            </div>

            <div className="form-group">
              <label className="form-label">Expected Duration (hours)</label>
              <select 
                className="form-select"
                value={formData.eventDuration}
                onChange={(e) => updateFormData('eventDuration', parseInt(e.target.value))}
              >
                {[1,2,3,4,5,6,8,12].map(hours => (
                  <option key={hours} value={hours}>{hours} hour{hours > 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Special Requests (Optional)</label>
              <textarea
                className="form-textarea"
                rows={3}
                value={formData.specialRequests}
                onChange={(e) => updateFormData('specialRequests', e.target.value)}
                placeholder="Any special requests or notes for the performer"
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <h3 className="card-title">Your Details</h3>
            
            {blacklistWarning && (
              <div style={{ 
                background: '#dc2626', 
                color: 'white', 
                padding: '1rem', 
                borderRadius: '8px',
                fontWeight: '600'
              }}>
                {blacklistWarning}
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                value={formData.clientName}
                onChange={(e) => updateFormData('clientName', e.target.value)}
                placeholder="As shown on your ID"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                value={formData.clientEmail}
                onChange={(e) => updateFormData('clientEmail', e.target.value)}
                placeholder="your@email.com"
              />
            </div>

            <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="tel"
                  className="form-input"
                  value={formData.clientPhone}
                  onChange={(e) => updateFormData('clientPhone', e.target.value)}
                  placeholder="+61 400 000 000"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Age</label>
                <input
                  type="number"
                  className="form-input"
                  min="18"
                  max="100"
                  value={formData.clientAge}
                  onChange={(e) => updateFormData('clientAge', e.target.value)}
                  placeholder="18"
                />
              </div>
            </div>

            <div style={{
              background: 'rgba(249, 115, 22, 0.1)',
              border: '1px solid rgba(249, 115, 22, 0.3)',
              borderRadius: '8px',
              padding: '1rem'
            }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
                <strong style={{ color: 'var(--primary)' }}>Privacy Notice:</strong> Your personal information is encrypted and stored securely. 
                It will only be used for age verification and booking purposes.
              </p>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <h3 className="card-title">ID Verification</h3>
            
            <div style={{
              background: 'rgba(249, 115, 22, 0.1)',
              border: '1px solid rgba(249, 115, 22, 0.3)',
              borderRadius: '8px',
              padding: '1rem',
              marginBottom: '1.5rem'
            }}>
              <h4 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>🔒 Secure ID Verification</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0 }}>
                As required by Western Australian law, we must verify that all clients are 18+. 
                Your ID is encrypted and only accessible to authorized personnel.
              </p>
            </div>

            <div className="form-group">
              <label className="form-label">ID Document Type</label>
              <select 
                className="form-select"
                value={formData.idDocumentType}
                onChange={(e) => updateFormData('idDocumentType', e.target.value)}
              >
                <option value="">Select ID type...</option>
                <option value="drivers_license">Driver's License</option>
                <option value="passport">Passport</option>
                <option value="proof_of_age">Proof of Age Card</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Upload ID Document</label>
              <input
                ref={idFileRef}
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => updateFormData('idDocumentFile', e.target.files?.[0] || null)}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => idFileRef.current?.click()}
                style={{ width: '100%', padding: '1rem' }}
              >
                {formData.idDocumentFile ? '✓ ID Uploaded' : '📎 Choose ID File'}
              </button>
              {formData.idDocumentFile && (
                <p style={{ color: 'var(--success)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                  Selected: {formData.idDocumentFile.name}
                </p>
              )}
            </div>

            <div style={{
              background: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              borderRadius: '8px',
              padding: '1rem'
            }}>
              <h4 style={{ color: 'var(--success)', marginBottom: '0.5rem' }}>ID Requirements:</h4>
              <ul style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', paddingLeft: '1.2rem' }}>
                <li>Must be a clear, readable photo or scan</li>
                <li>Must show your full name and date of birth</li>
                <li>Document must be current and not expired</li>
                <li>Accepted formats: JPG, PNG, PDF (max 10MB)</li>
              </ul>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <h3 className="card-title">Payment & Final Confirmation</h3>
            
            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="radio"
                    name="paymentType"
                    value="payid"
                    checked={formData.paymentType === 'payid'}
                    onChange={(e) => updateFormData('paymentType', e.target.value)}
                  />
                  PayID Receipt Upload
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="radio"
                    name="paymentType"
                    value="stripe"
                    checked={formData.paymentType === 'stripe'}
                    onChange={(e) => updateFormData('paymentType', e.target.value)}
                  />
                  Online Payment (Stripe)
                </label>
              </div>
            </div>

            {formData.paymentType === 'payid' && (
              <div className="form-group">
                <label className="form-label">Upload PayID Receipt</label>
                <input
                  ref={receiptFileRef}
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => updateFormData('paymentReceiptFile', e.target.files?.[0] || null)}
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => receiptFileRef.current?.click()}
                  style={{ width: '100%', padding: '1rem' }}
                >
                  {formData.paymentReceiptFile ? '✓ Receipt Uploaded' : '📎 Choose Receipt File'}
                </button>
                {formData.paymentReceiptFile && (
                  <p style={{ color: 'var(--success)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                    Selected: {formData.paymentReceiptFile.name}
                  </p>
                )}
              </div>
            )}

            <div style={{ marginTop: '2rem' }}>
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '1rem' }}>
                <input
                  type="checkbox"
                  checked={formData.ageConfirmed}
                  onChange={(e) => updateFormData('ageConfirmed', e.target.checked)}
                  style={{ marginTop: '0.2rem' }}
                />
                <span style={{ fontSize: '0.9rem', lineHeight: '1.4' }}>
                  I confirm that I am 18 years of age or older and understand that this booking is for adult entertainment services.
                </span>
              </label>

              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                <input
                  type="checkbox"
                  checked={formData.termsAccepted}
                  onChange={(e) => updateFormData('termsAccepted', e.target.checked)}
                  style={{ marginTop: '0.2rem' }}
                />
                <span style={{ fontSize: '0.9rem', lineHeight: '1.4' }}>
                  I agree to the Terms of Service, Privacy Policy, and understand that all bookings are subject to vetting approval. 
                  I consent to background checks and verification procedures.
                </span>
              </label>
            </div>

            <div style={{
              background: 'rgba(249, 115, 22, 0.1)',
              border: '1px solid rgba(249, 115, 22, 0.3)',
              borderRadius: '8px',
              padding: '1rem'
            }}>
              <h4 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>What Happens Next?</h4>
              <ol style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', paddingLeft: '1.2rem' }}>
                <li>Your application will be reviewed within 24 hours</li>
                <li>We'll verify your ID and payment information</li>
                <li>You'll receive email confirmation of approval/decline</li>
                <li>If approved, booking details will be sent to the performer</li>
                <li>Final confirmation will be provided 24 hours before the event</li>
              </ol>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="card" style={{ maxWidth: '800px', margin: '2rem auto' }}>
      {/* Progress Indicator */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
          {[1, 2, 3, 4, 5].map(step => (
            <div
              key={step}
              style={{
                width: '2rem',
                height: '2rem',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '600',
                fontSize: '0.9rem',
                backgroundColor: step <= currentStep ? 'var(--primary)' : 'var(--bg-tertiary)',
                color: step <= currentStep ? 'white' : 'var(--text-muted)'
              }}
            >
              {step}
            </div>
          ))}
        </div>
        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textAlign: 'center' }}>
          Step {currentStep} of 5: {
            ['Performer & Service', 'Event Details', 'Your Details', 'ID Verification', 'Payment & Terms'][currentStep - 1]
          }
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div style={{ 
          background: '#dc2626', 
          color: 'white', 
          padding: '1rem', 
          borderRadius: '8px',
          marginBottom: '1.5rem'
        }}>
          {error}
        </div>
      )}

      {/* Step Content */}
      {renderStepContent()}

      {/* Navigation Buttons */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginTop: '2rem',
        paddingTop: '2rem',
        borderTop: '1px solid var(--border)'
      }}>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={prevStep}
          disabled={currentStep === 1}
          style={{ visibility: currentStep === 1 ? 'hidden' : 'visible' }}
        >
          ← Previous
        </button>

        {currentStep < 5 ? (
          <button
            type="button"
            className="btn"
            onClick={nextStep}
          >
            Next →
          </button>
        ) : (
          <button
            type="button"
            className="btn"
            onClick={submitVettingApplication}
            disabled={isSubmitting}
            style={{ 
              background: isSubmitting ? 'var(--bg-tertiary)' : 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
              minWidth: '150px'
            }}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Application'}
          </button>
        )}
      </div>
    </div>
  );
};

export default BookingForm;