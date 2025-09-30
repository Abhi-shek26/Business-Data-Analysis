import  { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadFiles } from '../services/api';
import './UploadPage.css';

const UploadPage = () => {
    const [files, setFiles] = useState([]);
    const [openAIKey, setOpenAIKey] = useState('');
    const [mistralKey, setMistralKey] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleFileChange = (e) => {
        setFiles(e.target.files);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (files.length === 0) {
            setError('Please select at least one file to upload.');
            return;
        }
        if (!openAIKey || !mistralKey) {
            setError('Please enter both API keys.');
            return;
        }

        const formData = new FormData();
        for (let i = 0; i < files.length; i++) {
            formData.append('files', files[i]);
        }

        formData.append('openai_api_key', openAIKey);
        formData.append('mistral_api_key', mistralKey);
        setIsUploading(true);
        setError('');

        try {
            const response = await uploadFiles(formData);
            const { jobId } = response.data;
            navigate(`/result/${jobId}`);
        } catch (err) {
            setError('File upload failed. Please try again.');
            console.error(err);
            setIsUploading(false);
        }
    };

    return (
        <div className="upload-container">
            <h1>Data Domain Analysis</h1>
             <input
          type="password"
          placeholder="Gemini API Key"
          value={openAIKey}
          onChange={(e) => setOpenAIKey(e.target.value)}
          className="api-key-input"
          required
        />
        <input
          type="password"
          placeholder="Mistral API Key"
          value={mistralKey}
          onChange={(e) => setMistralKey(e.target.value)}
          className="api-key-input"
          required
        />
            <p>Upload your documents (PDF, Excel, Images) to identify relevant business domains.</p>
            <form onSubmit={handleSubmit}>
                <input type="file" multiple onChange={handleFileChange} className="file-input" />
               
                <button type="submit" disabled={isUploading}>
                    {isUploading ? 'Uploading...' : 'Analyze Documents'}
                </button>
            </form>
            {error && <p className="error-message">{error}</p>}
        </div>
    );
};

export default UploadPage;
