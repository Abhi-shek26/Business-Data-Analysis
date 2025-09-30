import ReactJson from 'react-json-view';

const JsonViewer = ({ data }) => {
    return (
        <ReactJson 
            src={data}
            theme="monokai"
            iconStyle="circle"
            displayDataTypes={false}
            name={false}
            style={{ padding: '20px', borderRadius: '8px' }}
        />
    );
};

export default JsonViewer;
