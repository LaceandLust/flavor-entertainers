
"use client";

import { useState } from 'react';

const BookingPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    eventDate: '',
    eventTime: '',
    service: '',
    message: '',
    idUpload: null as File | null,
    ageVerification: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState<'success' | 'error' | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;

    if (type === 'checkbox') {
      const { checked } = e.target as HTMLInputElement;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFormData((prev) => ({ ...prev, idUpload: e.target.files![0] }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmissionStatus(null); // Reset status on new submission

    // Client-side validation
    if (!formData.name || !formData.email || !formData.phone || !formData.eventDate || !formData.eventTime || !formData.service || !formData.idUpload || !formData.ageVerification) {
      alert('Please fill in all required fields and confirm age verification.');
      setIsSubmitting(false);
      return;
    }

    // Basic email validation
    const emailRegex = /^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/;
    if (!emailRegex.test(formData.email)) {
      alert('Please enter a valid email address.');
      setIsSubmitting(false);
      return;
    }

    // Basic phone validation (simple check for digits and common characters)
    const phoneRegex = /^[0-9\s\-\(\)]+$/;
    if (!phoneRegex.test(formData.phone)) {
      alert('Please enter a valid phone number.');
      setIsSubmitting(false);
      return;
    }

    // Basic XSS sanitization for message (client-side, server-side is more critical)
    const sanitizeInput = (input: string) => {
      const div = document.createElement('div');
      div.appendChild(document.createTextNode(input));
      return div.innerHTML;
    };

    try {
      let idUploadBase64 = null;
      if (formData.idUpload) {
        const reader = new FileReader();
        reader.readAsDataURL(formData.idUpload);
        idUploadBase64 = await new Promise<string>((resolve) => {
          reader.onloadend = () => {
            resolve(reader.result as string);
          };
        });
      }

      const response = await fetch('/api/book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          eventDate: formData.eventDate,
          eventTime: formData.eventTime,
          service: formData.service,
          message: sanitizeInput(formData.message), // Sanitize message
          idUpload: idUploadBase64,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log(result);

      setSubmissionStatus('success');
    } catch (error) {
      console.error('Error submitting booking:', error);
      setSubmissionStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-center text-white mb-8">Book a Performer</h1>
      <div className="max-w-2xl mx-auto bg-gray-800 p-8 rounded-lg shadow-lg">
        {submissionStatus === 'success' ? (
          <div className="text-center text-white">
            <h2 className="text-2xl font-bold mb-4">Booking Submitted!</h2>
            <p>Your booking request has been received and is pending approval. We will contact you shortly.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <input type="text" name="name" placeholder="Your Name" className="bg-gray-700 text-white p-3 rounded-lg" onChange={handleChange} required />
              <input type="email" name="email" placeholder="Your Email" className="bg-gray-700 text-white p-3 rounded-lg" onChange={handleChange} required />
              <input type="tel" name="phone" placeholder="Your Phone" className="bg-gray-700 text-white p-3 rounded-lg" onChange={handleChange} required />
              <input type="date" name="eventDate" className="bg-gray-700 text-white p-3 rounded-lg" onChange={handleChange} required />
              <input type="time" name="eventTime" className="bg-gray-700 text-white p-3 rounded-lg" onChange={handleChange} required />
              <select name="service" className="bg-gray-700 text-white p-3 rounded-lg" onChange={handleChange} required>
                <option value="">Select a Service</option>
                <option value="dancer">Dancer</option>
                <option value="singer">Singer</option>
                {/* Add more services */}
              </select>
            </div>
            <textarea name="message" placeholder="Your Message" className="bg-gray-700 text-white p-3 rounded-lg w-full mt-6" rows={4} onChange={handleChange}></textarea>
            <div className="mt-6">
              <label htmlFor="idUpload" className="block text-white mb-2">Upload ID (Image)</label>
              <input type="file" id="idUpload" name="idUpload" accept="image/*" className="bg-gray-700 text-white p-3 rounded-lg w-full" onChange={handleFileChange} required />
            </div>
            <div className="mt-6">
              <label className="flex items-center text-white">
                <input type="checkbox" name="ageVerification" className="mr-2" onChange={handleChange} required />
                I confirm I am 18 years or older.
              </label>
            </div>
            <div className="mt-8 text-center">
              <button type="submit" className="bg-secondary text-white font-bold py-3 px-8 rounded-lg hover:bg-orange-700 transition-colors" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Submit Booking'}
              </button>
            </div>
            {submissionStatus === 'error' && (
              <p className="text-red-500 text-center mt-4">There was an error submitting your booking. Please try again.</p>
            )}
          </form>
        )}
        <div className="bg-yellow-500 text-black p-4 rounded-lg mt-8 text-center">
          <p className="font-bold">Warning:</p>
          <p>You must be 18 years or older to book a performer. All bookings are subject to age verification as per Western Australian law.</p>
        </div>
      </div>
    </div>
  );
};

export default BookingPage;
