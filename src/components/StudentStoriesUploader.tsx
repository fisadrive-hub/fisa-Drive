import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Loader2,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  createStudentStory,
  deleteStudentStory,
  fetchStudentStories,
  uploadStudentPhotoFile,
} from '../lib/studentStoriesStore';
import type { SheffieldOrRotherham, StudentStory } from '../types/booking';
import { ResilientImage } from './ResilientImage';

interface StudentStoriesUploaderProps {
  onStoriesChanged?: () => void;
}

export const StudentStoriesUploader: React.FC<StudentStoriesUploaderProps> = ({
  onStoriesChanged,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [stories, setStories] = useState<StudentStory[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [studentName, setStudentName] = useState('');
  const [location, setLocation] = useState<SheffieldOrRotherham>('Sheffield');
  const [passResult, setPassResult] = useState('Passed 1st time');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoadingList(true);
    fetchStudentStories()
      .then((list) => {
        if (!cancelled) setStories(list);
      })
      .finally(() => {
        if (!cancelled) setLoadingList(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFilePicked = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a JPEG, PNG, or WebP photo.');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setErrorMsg('');
    setSuccessMsg('');
  };

  const clearSelectedPhoto = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (studentName.trim().length < 2) {
      setErrorMsg('Please enter the student name (at least 2 characters).');
      return;
    }
    if (passResult.trim().length < 2) {
      setErrorMsg('Please enter the pass result (e.g. Passed 1st time · 2 minors).');
      return;
    }
    if (comment.trim().length < 5) {
      setErrorMsg('Please add the student comment (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    try {
      let uploadedUrl: string | undefined;
      if (selectedFile) {
        uploadedUrl = await uploadStudentPhotoFile(selectedFile);
      }

      const created = await createStudentStory({
        studentName: studentName.trim(),
        location,
        passResult: passResult.trim(),
        comment: comment.trim(),
        rating,
        photoUrl: uploadedUrl,
      });

      setStories((prev) => [created, ...prev]);
      setStudentName('');
      setPassResult('Passed 1st time');
      setRating(5);
      setComment('');
      clearSelectedPhoto();
      setSuccessMsg(`Published ${created.studentName} to the website.`);
      onStoriesChanged?.();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not publish student story. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (story: StudentStory) => {
    setDeletingId(story.id);
    try {
      await deleteStudentStory(story);
      setStories((prev) => prev.filter((item) => item.id !== story.id));
      onStoriesChanged?.();
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Upload Form */}
      <form
        onSubmit={(e) => void handlePublish(e)}
        className="bg-surface border border-border rounded-sm p-6 sm:p-8 space-y-6"
      >
        <div>
          <h2 className="font-display text-2xl font-bold text-charcoal">
            Add Student Pass Photo &amp; Comment
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Upload a photo from your phone or computer and enter their review to display it live on
            the FisaDrive homepage.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Photo Dropzone */}
          <div className="lg:col-span-5">
            <label className="block text-sm font-semibold text-charcoal mb-2">
              Student Photo
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFilePicked(e.target.files?.[0])}
              className="sr-only"
              id="student-photo-input"
            />

            {previewUrl ? (
              <div className="relative rounded-sm overflow-hidden border border-border aspect-[4/3] bg-background">
                <img
                  src={previewUrl}
                  alt="Selected student pass preview"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={clearSelectedPhoto}
                  aria-label="Remove selected photo"
                  className="absolute top-3 right-3 bg-charcoal/90 hover:bg-charcoal text-white p-1.5 rounded-sm cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label
                htmlFor="student-photo-input"
                className="flex flex-col items-center justify-center border-2 border-dashed border-border hover:border-charcoal/50 bg-background rounded-sm aspect-[4/3] p-6 text-center cursor-pointer transition-colors"
              >
                <div className="w-12 h-12 rounded-sm bg-amber/20 text-charcoal flex items-center justify-center mb-3">
                  <Camera className="w-6 h-6" />
                </div>
                <span className="font-display font-semibold text-base text-charcoal">
                  Choose Student Photo
                </span>
                <span className="text-xs text-muted-foreground mt-1">
                  Tap to pick from phone gallery or computer (JPEG, PNG, WebP)
                </span>
              </label>
            )}
          </div>

          {/* Comment & Metadata Fields */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="story-student-name"
                  className="block text-sm font-medium text-charcoal mb-1"
                >
                  Student Name *
                </label>
                <input
                  id="story-student-name"
                  type="text"
                  required
                  maxLength={80}
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g. Amina Patel"
                  className="w-full px-3.5 py-2.5 bg-background border border-border rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-charcoal"
                />
              </div>

              <div>
                <label
                  htmlFor="story-location"
                  className="block text-sm font-medium text-charcoal mb-1"
                >
                  Area
                </label>
                <select
                  id="story-location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value as SheffieldOrRotherham)}
                  className="w-full px-3.5 py-2.5 bg-background border border-border rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-charcoal"
                >
                  <option value="Sheffield">Sheffield</option>
                  <option value="Rotherham">Rotherham</option>
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="story-pass-result"
                  className="block text-sm font-medium text-charcoal mb-1"
                >
                  Test Result *
                </label>
                <input
                  id="story-pass-result"
                  type="text"
                  required
                  maxLength={80}
                  value={passResult}
                  onChange={(e) => setPassResult(e.target.value)}
                  placeholder="e.g. Passed 1st time · 2 minors"
                  className="w-full px-3.5 py-2.5 bg-background border border-border rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-charcoal"
                />
              </div>

              <div>
                <span className="block text-sm font-medium text-charcoal mb-1">
                  Star Rating
                </span>
                <div className="flex items-center gap-1.5 h-10">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => setRating(starVal)}
                      aria-label={`Rate ${starVal} stars`}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          starVal <= rating
                            ? 'fill-amber text-amber'
                            : 'text-border'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs text-muted-foreground ml-2 tabular-nums">
                    {rating}/5
                  </span>
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="story-comment"
                className="block text-sm font-medium text-charcoal mb-1"
              >
                Student Comment *
              </label>
              <textarea
                id="story-comment"
                required
                rows={4}
                maxLength={500}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write what the student said about their lessons with Kaz..."
                className="w-full px-3.5 py-2.5 bg-background border border-border rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-amber focus:border-charcoal resize-y"
              />
            </div>
          </div>
        </div>

        {errorMsg && (
          <p
            role="alert"
            className="text-sm font-medium text-red-700 bg-red-50 border border-red-200 px-4 py-2.5 rounded-sm"
          >
            {errorMsg}
          </p>
        )}

        {successMsg && (
          <p className="text-sm font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 bg-amber hover:bg-amber-dark text-charcoal font-display font-semibold uppercase tracking-wider text-sm px-6 h-11 rounded-sm transition-colors cursor-pointer disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            <span>{submitting ? 'Publishing...' : 'Publish to Website'}</span>
          </button>
        </div>
      </form>

      {/* Published Stories List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-bold text-charcoal">
            Published Student Stories ({stories.length})
          </h3>
        </div>

        {loadingList ? (
          <div className="py-8 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-amber-dark" />
          </div>
        ) : stories.length === 0 ? (
          <div className="bg-surface border border-border rounded-sm p-8 text-center text-sm text-muted-foreground">
            No uploaded student stories yet. Add your first student pass photo and comment above.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {stories.map((story) => (
              <div
                key={story.id}
                className="bg-surface border border-border rounded-sm p-5 flex gap-4 justify-between items-start"
              >
                <div className="flex gap-4 min-w-0">
                  {story.photoUrl && (
                    <div className="w-20 h-20 rounded-sm overflow-hidden border border-border shrink-0">
                      <ResilientImage
                        src={story.photoUrl}
                        alt={`${story.studentName} pass photo`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="min-w-0">
                    <h4 className="font-display font-bold text-charcoal text-lg truncate">
                      {story.studentName}
                    </h4>
                    <p className="text-xs text-muted-foreground mb-2">
                      {story.location} · {story.passResult}
                    </p>
                    <p className="text-sm text-charcoal/85 line-clamp-3">“{story.comment}”</p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={deletingId === story.id}
                  onClick={() => void handleDelete(story)}
                  aria-label={`Remove ${story.studentName}`}
                  className="p-2 text-red-700 hover:bg-red-50 rounded-sm border border-transparent hover:border-red-200 transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                >
                  {deletingId === story.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
