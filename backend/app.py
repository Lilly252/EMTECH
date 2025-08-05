import pandas as pd
from flask import Flask, jsonify
from flask_cors import CORS
import os

# Crear la aplicación de Flask
app = Flask(__name__)
# Habilitar CORS para permitir peticiones desde el frontend
CORS(app)

def load_locations():
    """
    Carga y procesa los datos desde el archivo CSV.
    """
    try:
        # Construir la ruta absoluta al archivo CSV para evitar errores de 'FileNotFound'
        script_dir = os.path.dirname(os.path.abspath(__file__))
        csv_path = os.path.join(script_dir, 'data', 'BaseTLX.csv')

        # Cargar el CSV usando pandas, especificando la codificación 'latin-1'
        df = pd.read_csv(csv_path, encoding='latin-1')

        # Seleccionar y renombrar las columnas que nos interesan
        df_selected = df[['id', 'nom_estab', 'nom_vial', 'numero_ext', 'nomb_asent', 'municipio', 'cod_postal', 'latitud', 'longitud', 'telefono', 'correoelec', 'www']].copy()
        df_selected.rename(columns={
            'id': 'id',
            'nom_estab': 'name',
            'nom_vial': 'street',
            'numero_ext': 'street_number',
            'nomb_asent': 'neighborhood',
            'municipio': 'city',
            'cod_postal': 'zipcode',
            'latitud': 'lat',
            'longitud': 'lon',
            'telefono': 'phone',
            'correoelec': 'email',
            'www': 'website'
        }, inplace=True)

        # Crear una columna de dirección completa
        df_selected['address'] = df_selected.apply(
            lambda row: f"{row['street']} {row['street_number']}, {row['neighborhood']}, {row['city']}, {row['zipcode']}",
            axis=1
        )

        # Eliminar filas donde latitud o longitud son nulas
        df_selected.dropna(subset=['lat', 'lon'], inplace=True)

        # Convertir el DataFrame a una lista de diccionarios
        locations = df_selected.to_dict(orient='records')
        return locations

    except FileNotFoundError:
        return []

# Cargar los datos una vez al iniciar la aplicación
locations_data = load_locations()

@app.route('/api/locations', methods=['GET'])
def get_locations():
    """
    Endpoint de la API para obtener todas las ubicaciones.
    """
    if not locations_data:
        return jsonify({"error": "No se pudieron cargar los datos o el archivo no se encontró."}), 404
    return jsonify(locations_data)

if __name__ == '__main__':
    # Iniciar el servidor de Flask en el puerto 5001
    # Se usa un puerto diferente al 5000 por defecto para evitar conflictos
    app.run(debug=True, port=5001)
