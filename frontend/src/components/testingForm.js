import FormRow from './FormRow';
import { useDispatch, useSelector } from 'react-redux';
import { handleChange, testData } from '../features/estimationData/estimationDataSlice';
import { useState } from 'react';
import Wrapper from '../Wrappers/ParametersForm';
import { toast } from 'react-toastify';

const TestingForm = () => {
    const { t1, t2,t3,t4,t5,t6, isTesting , selectedInputHeaders, selectedOutputHeaders} = useSelector((store) => store.estimationData)
    const dispatch = useDispatch();
    const [csvFile, setCSVFile] = useState(null)
    const [csvData, setCSVData] = useState([]);
    const handleInput = (e) => {
        const name = e.target.name;
        const value = e.target.value;
        dispatch(handleChange({ name, value }))
    };
    const handleFileChange = (event) => {
        const file = event.target.files[0];
        setCSVFile(file);
        console.log(file)
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const csvText = e.target.result;
                setCSVData(csvText);
            };

            reader.readAsText(file);
        }
    }
    const parseCSV = (csvText, type) => {
        if (csvText.length === 0) {
            return;
        }
        const lines = csvText.split("\n");
        const headers = lines[0].split(",");
        const parsedData = [];
        const startIndex = type === 'Head' ? 1 : Math.max(1, lines.length - 11);
        const endIndex = type === 'Head' ? Math.min(11, lines.length) : lines.length;
        for (let i = startIndex; i < endIndex; i++) {
            const currentLine = lines[i].split(",");

            if (currentLine.length === headers.length) {
                const row = {};
                for (let j = 0; j < headers.length; j++) {
                    row[headers[j].trim()] = currentLine[j].trim();
                }
                parsedData.push(row);
            }
        }
        dispatch(handleChange({ name: 'parsedData', value: parsedData }))
    };
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!t1 || !t2 || !t3 || !t4 || !t5 || !t6 || !csvFile) {
            toast.error('Please enter all parameters')
            return;
        }
        const formData = new FormData();
        formData.append('t1', t1);
        formData.append('t2', t2);
        formData.append('t3', t3);
        formData.append('t4', t4);
        formData.append('t5', t5);
        formData.append('t6', t6);
        formData.append('selectedInputHeaders', selectedInputHeaders);
        formData.append('selectedOutputHeaders', selectedOutputHeaders);
        formData.append('csvData', csvFile);
        dispatch(testData(formData))
    }
    return (
        <Wrapper>
            <form className='form form-row'>
                <h3>Testing Data</h3>
                <FormRow name='CSV File' type='file' handleChange={handleFileChange} acceptFormat='.csv' />
                <div className="btn-container ">
                    <button type="button" className="btn" onClick={() => parseCSV(csvData, 'Head')} >Head</button>
                    <button type="button" className="btn" onClick={() => parseCSV(csvData, 'Tail')}>Tail</button>
                </div>
                <div className="form-center">
                    
                </div>
                <button type='submit' className='btn btn-block' onClick={handleSubmit}>
                    {isTesting ? 'Testing...' : 'Test'}
                </button>
            </form>
        </Wrapper>
    )
}

export default TestingForm