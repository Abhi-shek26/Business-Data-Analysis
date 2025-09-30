import  { useState, useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getAnalysisResult } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import DomainCard from '../components/DomainCard';
import ProductListCard from '../components/ProductListCard';
import './ResultPage.css';

const ResultPage = () => {
    const { jobId } = useParams();
    const [status, setStatus] = useState('processing');
    const [resultData, setResultData] = useState(null);
    const [error, setError] = useState('');

    // --- STATE MANAGEMENT ---
    const [selectedDomain, setSelectedDomain] = useState('All Domains');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [searchTerm, setSearchTerm] = useState(''); 
    const [filterType, setFilterType] = useState('All');     

    // --- DATA FETCHING & INITIALIZATION ---
useEffect(() => {
    const pollResult = async () => {
        try {
            const response = await getAnalysisResult(jobId);
            const { status: currentStatus, data, error: apiError } = response.data;
            if (currentStatus === 'completed') {
                setStatus('completed'); 
                setResultData(data);
                if (data?.data_domains?.length > 0) {
                    setSelectedProduct(data.data_domains[0]);
                }
            } else if (currentStatus === 'failed') {
                setError(apiError || 'An unknown error occurred.');
                setStatus('failed');
            } else {
                setTimeout(pollResult, 3000);
            }
        } catch (err) {
            setError('Failed to fetch results.');
            setStatus('failed');
        }
    };
    pollResult();
}, [jobId]);

    
    // --- FILTERING LOGIC (This was correct) ---
    const filteredProducts = useMemo(() => {
        if (!resultData?.data_domains) return [];
        let products = [...resultData.data_domains];
        if (selectedDomain !== 'All Domains') {
            products = products.filter(p => p.domain === selectedDomain);
        }
        if (searchTerm) {
            products = products.filter(p => 
                p.domain.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.description.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        if (filterType !== 'All') {
            products = products.filter(p => p.Data_or_Report === filterType);
        }
        return products;
    }, [resultData, selectedDomain, searchTerm, filterType]);

    // --- AUTO-SELECT LOGIC (This was correct) ---
    useEffect(() => {
        if (filteredProducts.length > 0) {
            if (!filteredProducts.find(p => p.domain === selectedProduct?.domain)) {
                setSelectedProduct(filteredProducts[0]);
            }
        } else {
            setSelectedProduct(null);
        }
    }, [filteredProducts, selectedProduct]);

    const handleDomainSelect = (domainName) => setSelectedDomain(domainName);

    if (status === 'processing') return <div className="status-card processing"><LoadingSpinner message="Analyzing..." /></div>;
    if (status === 'failed') return <div className="status-card failed">{error}</div>;
    if (!resultData) return null;

    // --- COMPLETE JSX WITH ALL UI ELEMENTS ---
    return (
        <>
            <div className="page-header1">
                <h1>Auto Data Catalog</h1>
                <p>Discover, understand, and validate enterprise data products</p>
            </div>
            <div className="result-page-container">
                {/* --- TOP SECTION: DOMAIN NAVIGATOR --- */}
                <div className="domain-navigator-section">
                    <div className="page-header">
                        <h1>Data Domains</h1>
                        <p>Click on a domain to filter data products and reports</p>
                    </div>
                    <div className="domain-grid">
                        {resultData.data_domains.map(domain => (
                            <DomainCard 
                                key={domain.domain} 
                                domain={domain} 
                                isSelected={selectedDomain === domain.domain}
                                onSelect={handleDomainSelect} 
                            />
                        ))}
                        <div className={`domain-selector-card all-domains-card ${selectedDomain === 'All Domains' ? 'selected' : ''}`} onClick={() => handleDomainSelect('All Domains')}>
                            <div className="card-header">
                                <span className="domain-tag">All Domains</span>
                                <span className="item-count">{resultData.data_domains.length} items</span>
                            </div>
                            <p className="card-description">View all data products and reports across all domains</p>
                        </div>
                    </div>
                </div>

                {/* --- BOTTOM SECTION: DATA PRODUCT EXPLORER --- */}
                <div className="product-explorer-section">
                    
                    {/* --- LEFT COLUMN: FILTERS (This was missing) --- */}
                    <div className="filter-column">
                        <h3>Search & Filters</h3>
                        <div className="filter-group">
                            <label>Search</label>
                            <input 
                                type="text" 
                                placeholder="Search reports or data..." 
                                value={searchTerm} 
                                onChange={(e) => setSearchTerm(e.target.value)} 
                            />
                        </div>
                        <div className="filter-group">
                            <label>Data Domain</label>
                            <select value={selectedDomain} onChange={(e) => handleDomainSelect(e.target.value)}>
                                <option value="All Domains">All Domains</option>
                                {resultData.data_domains.map(d => (
                                    <option key={d.domain} value={d.domain}>{d.domain}</option>
                                ))}
                            </select>
                        </div>
                        <div className="filter-group">
                            <label>Type</label>
                            <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                                <option value="All">All Types</option>
                                <option value="Data">Data</option>
                                <option value="Report">Report</option>
                            </select>
                        </div>
                    </div>

                    {/* --- MIDDLE COLUMN: PRODUCT LIST --- */}
                    <div className="product-list-column">
                        <div className="list-header">
                            <h4>Data Products & Reports ({filteredProducts.length} results)</h4>
                        </div>
                        <div className="product-list">
                            {filteredProducts.map(product => (
                                <ProductListCard 
                                    key={product.domain}
                                    product={product}
                                    isSelected={selectedProduct?.domain === product.domain}
                                    onSelect={setSelectedProduct}
                                />
                            ))}
                        </div>
                    </div>

                    {/* --- RIGHT COLUMN: PRODUCT DETAILS (This was also missing) --- */}
                    <div className="product-detail-column">
                        {selectedProduct ? (
                            <>
                                <div className="detail-header">
                                    <h2>{selectedProduct.domain}</h2>
                                    <div className="detail-tags">
                                        <span className="tag-type">{selectedProduct.Data_or_Report}</span>
                                    </div>
                                </div>
                                <br></br>
                                <div className="detail-content">
                                    <div className="detail-section">
                                        <h4>Description</h4>
                                        <p>{selectedProduct.description}</p>
                                    </div>
                                    <div className="detail-section">
                                        <h4>Business Context</h4>
                                        <p>{selectedProduct['Business Context']}</p>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <p>Select a product to see details, or adjust your filters.</p>
                        )}
                    </div>
                </div>
                < Link to="/" className="back-to-home">Analyse more files</Link>
            </div>
        </>
    );
};

export default ResultPage;
