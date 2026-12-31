import TaskForm from '../components/TaskForm';

const AddTaskPage = ({ subjectSuggestions, onCreate, onCancel, isSubmitting, serverError }) => {
  return (
    <section aria-labelledby="add-task-heading" className="form-page-wrapper">
      <div className="page-header">
        <div>
          <h2 id="add-task-heading" className="page-heading">
            Add New Task
          </h2>
          <p className="page-subtitle">
            Create an assignment, lab report, or study goal with a clear deadline.
          </p>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <TaskForm
            idPrefix="add-task-form"
            subjectSuggestions={subjectSuggestions}
            submitLabel="Create Task"
            cancelLabel="Back to Tasks"
            onSubmit={onCreate}
            onCancel={onCancel}
            isSubmitting={isSubmitting}
            serverError={serverError}
          />
        </div>
      </div>
    </section>
  );
};

export default AddTaskPage;
