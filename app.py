from flask import Flask, render_template, request, jsonify
import joblib
import pandas as pd
import numpy as np
import os

app = Flask(__name__)

MODEL_PATH = os.path.join(os.path.dirname(__file__), 'plot_price_model.pkl')
model = joblib.load(MODEL_PATH)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/predict', methods=['POST'])
def api_predict():
    try:
        payload = request.get_json()
        if isinstance(payload, dict):
            df = pd.DataFrame([payload])
        else:
            df = pd.DataFrame(payload)

        
        expected_cols = [
            'year', 'locality', 'lat', 'lon', 'distance_to_main_road_m',
            'nearest_school_m', 'nearest_bus_stop_m', 'nearest_railway_km',
            'nearest_metro_km', 'nearest_hospital_m', 'amenities_count',
            'infrastructure_score', 'crime_index', 'plot_area_sqft', 'price_per_sqft'
        ]

        for col in expected_cols:
            if col not in df.columns:
                
                if 'distance' in col or 'nearest' in col:
                    df[col] = [500]  
                elif 'lat' in col:
                    df[col] = [13.0827]
                elif 'lon' in col:
                    df[col] = [80.2707]
                elif 'score' in col:
                    df[col] = [5.0]
                elif 'crime' in col:
                    df[col] = [3.0]
                elif 'price_per_sqft' in col:
                    df[col] = [6000]
                elif 'amenities_count' in col:
                    df[col] = [5]
                elif 'plot_area' in col:
                    df[col] = [1000]
                elif 'year' in col:
                    df[col] = [2025]
                else:
                    df[col] = [0]

        preds = model.predict(df)
        base = float(preds[0])

        projections = {'base': base}
        for y in [1, 2, 5, 10]:
            projections[f'after_{y}_years'] = float(base * (1.05**y))

        return jsonify({
            'success': True,
            'prediction': base,
            'projections': projections
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)})


if __name__ == '__main__':
    import os
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port)
