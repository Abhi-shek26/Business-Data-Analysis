import './DomainCard.css';
const generatePastelColorFromString = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0; 
  }
  
  const hue = Math.abs(hash % 360); 
  const saturation = 75; 
  const lightness = 85;  
  
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
};

const DomainCard = ({ domain, isSelected, onSelect }) => {
  const itemCount = domain.description ? 1 : 0; 
  const cardColor = generatePastelColorFromString(domain.domain);
  const textColor = '#333';

  return (
    <div 
      className={`domain-selector-card ${isSelected ? 'selected' : ''}`} 
      onClick={() => onSelect(domain.domain)}
    >
      <div className="card-header">
        <span className="domain-tag" style={{ backgroundColor: cardColor, color: textColor, borderRadius: '20px', padding: '4px 10px' }}>
            {domain.domain}</span>
      </div>
      {/* <span className="item-count">{totalItems} items</span> */}
      <div className="card-body">
        <p className='card-description'>{domain.description}</p>
      </div>
    </div>
  );
};

export default DomainCard;
