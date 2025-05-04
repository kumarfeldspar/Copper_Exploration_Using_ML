# import pandas as pd
# import numpy as np
# from sklearn.ensemble import GradientBoostingRegressor
# from sklearn.model_selection import cross_val_score, RepeatedKFold
# from sklearn.metrics import mean_squared_error, r2_score
# import matplotlib
# import matplotlib.pyplot as plt
# import pickle
# import tempfile

# matplotlib.use('agg')  # Use non-GUI backend

# def gbmRakha(fn, selectedInputHeaders, selectedOutputHeaders, n_estimators, max_depth, loss, criterion, learning_rate):
#     try:
#         # Read CSV input file
#         fedf = pd.read_csv(fn)
#         # Drop rows with all zeros
#         fedf = fedf.loc[(fedf != 0).any(axis=1)]
#         fedf = fedf[fedf[selectedOutputHeaders[0]] != 0]
#         fedf = fedf.loc[:, selectedInputHeaders + selectedOutputHeaders]

#         # Creating feature variables
#         X = fedf.drop(selectedOutputHeaders, axis=1).to_numpy()
#         y = fedf[selectedOutputHeaders].values.ravel()

#         # Gradient Boosting Regressor
#         model = GradientBoostingRegressor(
#             n_estimators=n_estimators,
#             max_depth=max_depth,
#             loss=loss,
#             learning_rate=learning_rate,
#             criterion=criterion
#         )
#         # Cross-validation
#         cv = RepeatedKFold(n_splits=10, n_repeats=3, random_state=1)
#         n_scores = cross_val_score(model, X, y, scoring='neg_mean_absolute_error', cv=cv, n_jobs=-1, error_score='raise')

#         # Fit the model on the entire dataset
#         model.fit(X, y)

#         # Save the model
#         filename = 'gbmreg_model.sav'
#         pickle.dump(model, open(filename, 'wb'))

#         # Calculate MSE and R^2
#         predictions = model.predict(X)
#         mse = mean_squared_error(y, predictions)
#         r2 = r2_score(y, predictions)
#         print(f"Mean Squared Error (MSE): {mse}")
#         print(f"R^2 Score: {r2}")

#         # Calculate regression line equation (slope and intercept)
#         slope, intercept = np.polyfit(y, predictions, 1)
#         regression_eq = f"y = {slope:.4f}x + {intercept:.4f}"

#         # Plot Actual vs Predicted with regression line equation and R^2
#         plt.figure()
#         plt.scatter(y, predictions, color='green', label="Data points")
#         plt.plot(y, slope * y + intercept, color='blue', linestyle="--", label=f"{regression_eq}\n$R^2$ = {r2:.4f}")
#         plt.xlabel("Actual Values")
#         plt.ylabel("Predicted Values")
#         plt.title("GBMREG: Actual vs Predicted")
#         plt.legend()
#         plt.tight_layout()

#         # Save the plot
#         temp_file = tempfile.NamedTemporaryFile(suffix='.png', delete=False)
#         plt.savefig(temp_file.name)
#         plt.close()

#         return temp_file.name

#     except Exception as e:
#         print(f"Error in gbmRakha: {e}")
#         return None

# def gbmRakhaTest(csvData, selectedInputHeaders, selectedOutputHeaders):
#     try:
#         # Load the trained model
#         filename = 'gbmreg_model.sav'
#         model = pickle.load(open(filename, 'rb'))

#         # Read CSV data
#         df = pd.read_csv(csvData)

#         # Strip whitespace from column names
#         df.columns = df.columns.str.strip()
#         print(df.columns)

#         # Data processing: remove all-zero rows and zero outputs
#         df = df.loc[(df != 0).any(axis=1)]
#         df = df[df[selectedOutputHeaders[0]] != 0]

#         # Select only input, output, and holeid for the final dataframe
#         # <-- Minimal change: include 'holeid' in the output
#         df = df.loc[:, ['holeid'] + selectedInputHeaders + selectedOutputHeaders]

#         # Prepare features and target
#         X = df[selectedInputHeaders].to_numpy()
#         y = df[selectedOutputHeaders].values.ravel()

#         # Make predictions
#         predictions = model.predict(X)

#         # Calculate R^2 and regression equation
#         r2 = r2_score(y, predictions)
#         slope, intercept = np.polyfit(y, predictions, 1)
#         regression_eq = f"y = {slope:.4f}x + {intercept:.4f}"

#         # Add predictions to the DataFrame
#         df[f'Predicted_{selectedOutputHeaders[0]}'] = predictions

#         # Save the predictions (with holeid) to CSV
#         outfile = 'gbmreg_predictions.csv'
#         df.to_csv(outfile, index=False)

#         # Plot Actual vs Predicted
#         plt.figure()
#         plt.scatter(y, predictions, label="Data points")
#         plt.plot(y, slope * y + intercept, linestyle="--", label=f"{regression_eq}\n$R^2$ = {r2:.4f}")
#         plt.xlabel("Actual Values")
#         plt.ylabel("Predicted Values")
#         plt.title("GBMREG Test: Actual vs Predicted")
#         plt.legend()
#         plt.tight_layout()

#         # Save the plot image
#         temp_file = tempfile.NamedTemporaryFile(suffix='.png', delete=False)
#         plt.savefig(temp_file.name)
#         plt.close()

#         return outfile, temp_file.name

#     except Exception as e:
#         print(f"Error in gbmRakhaTest: {e}")
#         return None, None





import pandas as pd
import numpy as np
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.model_selection import cross_val_score, RepeatedKFold
from sklearn.metrics import mean_squared_error, r2_score
import matplotlib
import matplotlib.pyplot as plt
import pickle
import tempfile

matplotlib.use('agg')  # Use non-GUI backend

def gbmRakha(fn, selectedInputHeaders, selectedOutputHeaders, n_estimators, max_depth, loss, criterion, learning_rate):
    try:
        # Read CSV input file
        fedf = pd.read_csv(fn)
        # Drop rows with all zeros
        fedf = fedf.loc[(fedf != 0).any(axis=1)]
        fedf = fedf[fedf[selectedOutputHeaders[0]] != 0]
        fedf = fedf.loc[:, selectedInputHeaders + selectedOutputHeaders]

        # Creating feature variables
        X = fedf.drop(selectedOutputHeaders, axis=1).to_numpy()
        y = fedf[selectedOutputHeaders].values.ravel()

        # Gradient Boosting Regressor
        model = GradientBoostingRegressor(
            n_estimators=n_estimators,
            max_depth=max_depth,
            loss=loss,
            learning_rate=learning_rate,
            criterion=criterion
        )
        # Cross-validation
        cv = RepeatedKFold(n_splits=10, n_repeats=3, random_state=1)
        n_scores = cross_val_score(model, X, y, scoring='neg_mean_absolute_error', cv=cv, n_jobs=-1, error_score='raise')

        # Fit the model on the entire dataset
        model.fit(X, y)

        # Save the model
        filename = 'gbmreg_model.sav'
        pickle.dump(model, open(filename, 'wb'))

        # Calculate MSE and R^2
        predictions = model.predict(X)
        mse = mean_squared_error(y, predictions)
        r2 = r2_score(y, predictions)
        print(f"Mean Squared Error (MSE): {mse}")
        print(f"R^2 Score: {r2}")

        # Calculate regression line equation (slope and intercept)
        slope, intercept = np.polyfit(y, predictions, 1)
        regression_eq = f"y = {slope:.4f}x + {intercept:.4f}"

        # Plot Actual vs Predicted with regression line equation and R^2
        plt.figure()
        plt.scatter(y, predictions, color='green', label="Data points")
        plt.plot(y, slope * y + intercept, color='blue', linestyle="--", label=f"{regression_eq}\n$R^2$ = {r2:.4f}")
        plt.xlabel("Actual Values")
        plt.ylabel("Predicted Values")
        plt.title("GBMREG: Actual vs Predicted")
        plt.legend()
        plt.tight_layout()

        # Save the plot
        temp_file = tempfile.NamedTemporaryFile(suffix='.png', delete=False)
        plt.savefig(temp_file.name)
        plt.close()

        return temp_file.name

    except Exception as e:
        print(f"Error in gbmRakha: {e}")
        return None

def gbmRakhaTest(csvData, selectedInputHeaders, selectedOutputHeaders):
    try:
        # Load the trained model
        filename = 'gbmreg_model.sav'
        model = pickle.load(open(filename, 'rb'))

        # Read CSV data
        df = pd.read_csv(csvData)

        # Strip whitespace from column names
        df.columns = df.columns.str.strip()
        print(df.columns)

        # Data processing: remove all-zero rows and zero outputs
        df = df.loc[(df != 0).any(axis=1)]
        df = df[df[selectedOutputHeaders[0]] != 0]

        # Select only input, output, and holeid for the final dataframe
        df = df.loc[:, ['holeid'] + selectedInputHeaders + selectedOutputHeaders]

        # Prepare features and target
        X = df[selectedInputHeaders].to_numpy()
        y = df[selectedOutputHeaders].values.ravel()

        # Make predictions
        predictions = model.predict(X)

        # Calculate R^2 and regression equation
        r2 = r2_score(y, predictions)
        slope, intercept = np.polyfit(y, predictions, 1)
        regression_eq = f"y = {slope:.4f}x + {intercept:.4f}"

        # Add predictions to the DataFrame
        df[f'Predicted_{selectedOutputHeaders[0]}'] = predictions

        # Save the predictions (with holeid) to CSV
        outfile = 'gbmreg_predictions.csv'
        df.to_csv(outfile, index=False)

        # Plot Actual vs Predicted
        plt.figure()
        plt.scatter(y, predictions, label="Data points")
        plt.plot(y, slope * y + intercept, linestyle="--", label=f"{regression_eq}\n$R^2$ = {r2:.4f}")
        plt.xlabel("Actual Values")
        plt.ylabel("Predicted Values")
        plt.title("GBMREG Test: Actual vs Predicted")
        plt.legend()
        plt.tight_layout()

        # Save the plot image
        temp_file = tempfile.NamedTemporaryFile(suffix='.png', delete=False)
        plt.savefig(temp_file.name)
        plt.close()

        return outfile, temp_file.name

    except Exception as e:
        print(f"Error in gbmRakhaTest: {e}")
        return None, None