import './LoadingSpinner.css';

const LoadingSpinner = () => (
    <div className="spinner-container">
        <div className="loading-spinner"></div>
        <p>Analyzing documents... This may take a few moments.</p>
    </div>
);

export default LoadingSpinner;
