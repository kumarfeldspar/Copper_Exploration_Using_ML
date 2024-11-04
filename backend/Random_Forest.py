# RandomForest.py

import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
import pickle
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_squared_error
import matplotlib
import matplotlib.pyplot as plt
import pickle
import tempfile

# def rf3(csvData, selectedInputHeaders, selectedOutputHeaders, params, split_params):
#     try:
#         # Read CSV data
#         df = pd.read_csv(csvData)

#         # Feature and target variables
#         X = df[selectedInputHeaders].values
#         y = df[selectedOutputHeaders].values.ravel()

#         # Initialize the model with parameters
#         regr = RandomForestRegressor(
#             n_estimators=params.get('n_estimators', 100),
#             criterion=params.get('criterion', 'squared_error'),
#             max_depth=params.get('max_depth', None),
#             max_features=params.get('max_features', 'auto'),
#             bootstrap=params.get('bootstrap', True),
#             min_samples_leaf=params.get('min_samples_leaf', 1),
#             min_samples_split=params.get('min_samples_split', 2),
#             random_state=42  # For reproducibility
#         )

#         # Train the model
#         regr.fit(X, y)

#         # Save the model
#         filename = 'rf_model.sav'
#         pickle.dump(regr, open(filename, 'wb'))

#         print("hix")
#         return None

#     except Exception as e:
#         print("hi")
#         print(f"Error in rf3: {e}")
#         return None
    

matplotlib.use('agg')  # Use non-GUI backend

def rf3(csvData, selectedInputHeaders, selectedOutputHeaders, params,split_params):
    try:
        # Read CSV data
        df = pd.read_csv(csvData)

        # Feature and target variables
        X = df[selectedInputHeaders].values
        y = df[selectedOutputHeaders].values.ravel()

      # Initialize the model with parameters
        regr = RandomForestRegressor(
            n_estimators=params.get('n_estimators', 100),
            criterion=params.get('criterion', 'squared_error'),  # Corrected criterion
            max_depth=params.get('max_depth', 20),
            max_features=params.get('max_features', 'sqrt'),     # Corrected max_features
            bootstrap=params.get('bootstrap', True),
            min_samples_leaf=params.get('min_samples_leaf', 1),
            min_samples_split=params.get('min_samples_split', 2),
            random_state=42  # For reproducibility
        )

        # Train the model
        regr.fit(X, y)

        # Save the model
        filename = 'rf_model.sav'
        pickle.dump(regr, open(filename, 'wb'))

        # Calculate MSE on training data
        mse = mean_squared_error(y, regr.predict(X))
        print(f"Mean Squared Error (MSE) on training data: {mse}")

        # Plot Actual vs Predicted
        plt.figure()
        plt.scatter(y, regr.predict(X), color='blue')
        plt.xlabel("Actual Values")
        plt.ylabel("Predicted Values")
        plt.title("Random Forest: Actual vs Predicted on Training Data")
        plt.tight_layout()

        # Save the plot
        temp_file = tempfile.NamedTemporaryFile(suffix='.png', delete=False)
        plt.savefig(temp_file.name)
        plt.close()

        return temp_file.name

    except Exception as e:
        error_message="Error in rf3: {e}"
        print(error_message)
        return error_message
    
def rfTest3(csvData, selectedInputHeaders, selectedOutputHeaders, rf_t1, rf_t2, rf_t3, rf_t4, rf_t5, rf_t6):
    try:
        # Load the trained model
        filename = 'rf_model.sav'
        regr = pickle.load(open(filename, 'rb'))

        # Read CSV data
        df = pd.read_csv(csvData)
        df.columns = df.columns.str.strip()  # Strip whitespace from column names

        # Feature variables
        X = df[selectedInputHeaders].values

        # Make predictions
        predictions = regr.predict(X)

        # Add predictions to the DataFrame
        df[f'Predicted_{selectedOutputHeaders[0]}'] = predictions

        # Save the predictions to a CSV file
        outfile = 'rf_predictions.csv'
        df.to_csv(outfile, index=False)

        # Plot Actual vs Predicted if actual values are available
        if selectedOutputHeaders[0] in df.columns:
            y = df[selectedOutputHeaders[0]].values
            plt.figure()
            plt.scatter(y, predictions, color='blue')
            plt.xlabel("Actual Values")
            plt.ylabel("Predicted Values")
            plt.title("Random Forest Test: Actual vs Predicted")
            plt.tight_layout()

            # Save the plot to a temporary PNG file
            temp_file = tempfile.NamedTemporaryFile(suffix='.png', delete=False)
            plt.savefig(temp_file.name)
            plt.close()

            # Return both the CSV file path and the PNG plot file path
            return outfile, temp_file.name
        else:
            print("Actual values not provided in CSV data. Only predictions CSV will be returned.")
            return outfile, None

    except Exception as e:
        print(f"Error in rfTest3: {e}")
        return None, None
