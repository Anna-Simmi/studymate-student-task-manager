import { useState } from 'react';
import { getTodayInputDate, toInputDate } from '../utils/dateUtils';

const buildInitialValues = (initialData) => ({
  title: initialData?.title || '',
  subject: initialData?.subject || '',
  description: initialData?.description || '',
  dueDate: initialData?.dueDate ? toInputDate(initialData.dueDate) : getTodayInputDate(),
  priority: initialData?.priority || 'Medium',
  status: initialData?.status || 'Pending',
});

const validateForm = (values) => {
  const errors = {};

  if (!values.title.trim()) {
    errors.title = 'Task title is required.';
  } else if (values.title.trim().length > 120) {
    errors.title = 'Task title cannot exceed 120 characters.';
  }

  if (!values.subject.trim()) {
    errors.subject = 'Subject is required.';
  } else if (values.subject.trim().length > 80) {
    errors.subject = 'Subject cannot exceed 80 characters.';
  }

  if (values.description.trim().length > 1000) {
    errors.description = 'Description cannot exceed 1000 characters.';
  }

  if (!values.dueDate) {
    errors.dueDate = 'Due date is required.';
  }

  if (!['Low', 'Medium', 'High'].includes(values.priority)) {
    errors.priority = 'Please select a valid priority.';
  }

  if (!['Pending', 'In Progress', 'Completed'].includes(values.status)) {
    errors.status = 'Please select a valid status.';
  }

  return errors;
};

const TaskForm = ({
  initialData = null,
  subjectSuggestions = [],
  submitLabel = 'Save Task',
  cancelLabel = 'Cancel',
  onSubmit,
  onCancel,
  isSubmitting = false,
  serverError = '',
  idPrefix = 'task-form',
}) => {
  const [values, setValues] = useState(() => buildInitialValues(initialData));
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateForm(values);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      title: values.title.trim(),
      subject: values.subject.trim(),
      description: values.description.trim(),
      dueDate: values.dueDate,
      priority: values.priority,
      status: values.status,
    };

    const succeeded = await onSubmit(payload);
    if (succeeded && !initialData) {
      setValues(buildInitialValues(null));
      setErrors({});
    }
  };

  return (
    <form id={idPrefix} onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div className="alert-banner" role="alert">
          <span>{serverError}</span>
        </div>
      )}

      <div className="form-group">
        <label htmlFor={`${idPrefix}-title`} className="form-label">
          Task Title
          <span className="required-mark" aria-hidden="true">*</span>
        </label>
        <input
          id={`${idPrefix}-title`}
          name="title"
          type="text"
          className={`form-control ${errors.title ? 'invalid' : ''}`}
          placeholder="e.g., Submit DBMS Normalization Assignment"
          value={values.title}
          onChange={handleChange}
          maxLength={120}
          disabled={isSubmitting}
          required
        />
        {errors.title && <span className="field-error">{errors.title}</span>}
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor={`${idPrefix}-subject`} className="form-label">
            Subject
            <span className="required-mark" aria-hidden="true">*</span>
          </label>
          <input
            id={`${idPrefix}-subject`}
            name="subject"
            type="text"
            list={`${idPrefix}-subjects-list`}
            className={`form-control ${errors.subject ? 'invalid' : ''}`}
            placeholder="e.g., Database Systems"
            value={values.subject}
            onChange={handleChange}
            maxLength={80}
            disabled={isSubmitting}
            required
          />
          {subjectSuggestions.length > 0 && (
            <datalist id={`${idPrefix}-subjects-list`}>
              {subjectSuggestions.map((subject) => (
                <option key={subject} value={subject} />
              ))}
            </datalist>
          )}
          {errors.subject && <span className="field-error">{errors.subject}</span>}
        </div>

        <div className="form-group">
          <label htmlFor={`${idPrefix}-dueDate`} className="form-label">
            Due Date
            <span className="required-mark" aria-hidden="true">*</span>
          </label>
          <input
            id={`${idPrefix}-dueDate`}
            name="dueDate"
            type="date"
            className={`form-control ${errors.dueDate ? 'invalid' : ''}`}
            value={values.dueDate}
            onChange={handleChange}
            disabled={isSubmitting}
            required
          />
          {errors.dueDate && <span className="field-error">{errors.dueDate}</span>}
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor={`${idPrefix}-priority`} className="form-label">
            Priority
          </label>
          <select
            id={`${idPrefix}-priority`}
            name="priority"
            className={`form-control ${errors.priority ? 'invalid' : ''}`}
            value={values.priority}
            onChange={handleChange}
            disabled={isSubmitting}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
          {errors.priority && <span className="field-error">{errors.priority}</span>}
        </div>

        <div className="form-group">
          <label htmlFor={`${idPrefix}-status`} className="form-label">
            Status
          </label>
          <select
            id={`${idPrefix}-status`}
            name="status"
            className={`form-control ${errors.status ? 'invalid' : ''}`}
            value={values.status}
            onChange={handleChange}
            disabled={isSubmitting}
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
          {errors.status && <span className="field-error">{errors.status}</span>}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor={`${idPrefix}-description`} className="form-label">
          Description <span className="field-hint">(optional)</span>
        </label>
        <textarea
          id={`${idPrefix}-description`}
          name="description"
          className={`form-control ${errors.description ? 'invalid' : ''}`}
          placeholder="Add notes, chapters to study, or submission instructions..."
          value={values.description}
          onChange={handleChange}
          maxLength={1000}
          disabled={isSubmitting}
        />
        <span className="field-hint">{values.description.length}/1000 characters</span>
        {errors.description && <span className="field-error">{errors.description}</span>}
      </div>

      <div className="form-actions">
        {onCancel && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            {cancelLabel}
          </button>
        )}
        <button
          id={`${idPrefix}-submit`}
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default TaskForm;
