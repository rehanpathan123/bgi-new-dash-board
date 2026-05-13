import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';

import { complaintApi } from '../api/complaint.api.js';
import { Dropzone } from '../components/uploads/Dropzone.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Input } from '../components/ui/Input.jsx';
import { COMPLAINT_CATEGORIES } from '../constants/complaint.js';
import { ROUTES } from '../constants/routes.js';
import { useFileUpload } from '../hooks/useFileUpload.js';

const schema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(200),
  description: z.string().min(10, 'Tell us more (10+ characters)').max(5000),
  category: z.string().optional(),
  isAnonymous: z.boolean().optional(),
});

export default function ComplaintForm() {
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const upload = useFileUpload({ max: 5 });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      Object.entries(values).forEach(([k, v]) => v !== undefined && formData.append(k, v));
      upload.items.forEach((it) => formData.append('media', it.file));

      // Debug: log formData contents
      console.log('FormData contents:', {
        title: formData.get('title'),
        description: formData.get('description'),
        category: formData.get('category'),
        isAnonymous: formData.get('isAnonymous'),
        filesCount: upload.items.length,
      });

      const res = await complaintApi.create(formData);
      toast.success('Complaint submitted!');
      navigate(ROUTES.COMPLAINT_DETAIL(res.data.complaint?._id ?? res.data._id));
    } catch (err) {
      console.error('Complaint submission error:', err.response?.data || err.message);
      toast.error(err.response?.data?.message || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="card">
        <h1 className="mb-1 text-xl font-semibold text-slate-900">Submit a complaint</h1>
        <p className="mb-6 text-sm text-slate-500">
          The AI engine will classify and route it to the right department.
        </p>

        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <Input label="Title" {...register('title')} error={errors.title?.message} />

          <div>
            <label className="label" htmlFor="description">Description</label>
            <textarea
              id="description"
              rows={5}
              className="input"
              placeholder="Describe the issue, location, and impact..."
              {...register('description')}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div>
            <label className="label" htmlFor="category">Category (optional — AI will infer)</label>
            <select id="category" className="input" {...register('category')}>
              <option value="">-- Let AI decide --</option>
              {COMPLAINT_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="label">Media (images, audio, video)</p>
            <Dropzone
              items={upload.items}
              addFiles={upload.addFiles}
              removeFile={upload.removeFile}
              max={5}
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" {...register('isAnonymous')} />
            Submit anonymously
          </label>

          <Button type="submit" loading={submitting} className="w-full">
            Submit complaint
          </Button>
        </form>
      </div>
    </div>
  );
}
