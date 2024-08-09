// Purpose:  display Training plot
import { useSelector } from "react-redux"
import Wrapper from "../Wrappers/ParametersForm";

const EstimationResult = () => {
  const { trainingPlot } = useSelector((store) => store.estimationData)

  if (!trainingPlot) {
    return null; // Image data not available yet
  }
  return (
    <Wrapper>
      <div className="form form-row form-container">
        <h3>Training Plot</h3>
        <div className="form-center">
          <img src={trainingPlot} alt="Training Plot" className="resized-image" />
        </div>
      </div>
    </Wrapper>
  )
}

export default EstimationResult