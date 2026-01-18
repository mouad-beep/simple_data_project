'use client';

import { useState } from 'react';
import { ResearchInput } from '@/types';

interface ChatInputProps {
  onSubmit: (input: ResearchInput) => void;
  isLoading: boolean;
}

export default function ChatInput({ onSubmit, isLoading }: ChatInputProps) {
  const [formData, setFormData] = useState<ResearchInput>({
    company: '',
    product: '',
    agency: '',
    territory: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.company || !formData.product || !formData.agency || !formData.territory) {
      return;
    }
    onSubmit(formData);
  };

  const isValid =
    formData.company.trim() &&
    formData.product.trim() &&
    formData.agency.trim() &&
    formData.territory.trim();

  return (
    <form onSubmit={handleSubmit} className="card">
      <h2 className="card-header">Research Parameters</h2>

      <div className="grid-2">
        <div className="form-group">
          <label htmlFor="company" className="form-label">
            Company Name
          </label>
          <input
            type="text"
            id="company"
            name="company"
            value={formData.company}
            onChange={handleChange}
            placeholder="e.g., Dana Amini"
            className="form-input"
            disabled={isLoading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="product" className="form-label">
            Product/Service Focus
          </label>
          <input
            type="text"
            id="product"
            name="product"
            value={formData.product}
            onChange={handleChange}
            placeholder="e.g., Playground Equipment"
            className="form-input"
            disabled={isLoading}
          />
        </div>
      </div>

      <div className="grid-2">
        <div className="form-group">
          <label htmlFor="agency" className="form-label">
            Target Agency Type
          </label>
          <input
            type="text"
            id="agency"
            name="agency"
            value={formData.agency}
            onChange={handleChange}
            placeholder="e.g., Cities, Counties, School Districts"
            className="form-input"
            disabled={isLoading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="territory" className="form-label">
            Target Territory
          </label>
          <input
            type="text"
            id="territory"
            name="territory"
            value={formData.territory}
            onChange={handleChange}
            placeholder="e.g., California"
            className="form-input"
            disabled={isLoading}
          />
        </div>
      </div>

      <button
        type="submit"
        className="btn btn-primary"
        disabled={!isValid || isLoading}
        style={{ width: '100%', marginTop: '0.5rem' }}
      >
        {isLoading ? (
          <>
            <span className="loading-spinner" />
            Running Research...
          </>
        ) : (
          'Start Research'
        )}
      </button>
    </form>
  );
}
