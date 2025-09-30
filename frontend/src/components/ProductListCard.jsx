import './ProductListCard.css';

const ProductListCard = ({ product, isSelected, onSelect }) => (
    <div 
      className={`product-list-card ${isSelected ? 'selected' : ''}`} 
      onClick={() => onSelect(product)}
    >
        <h4 className="product-title">{product.domain}</h4>
        <div className="product-tags">
            <span className="tag-type">{product.Data_or_Report || 'N/A'}</span>
        </div>
        <p className="product-description">{product.description}</p>
    </div>
);

export default ProductListCard;
