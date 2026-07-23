FROM python:3.11-slim

# Set the working directory
WORKDIR /app

# Copy the requirements file and install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the application code
COPY api.py .
COPY extraction_engine.py .
COPY auto_detector.py .
# (Copy any other required backend files)

# Expose the port Flask runs on
EXPOSE 5000

# Set environment variables for production
ENV FLASK_APP=api.py
ENV FLASK_ENV=production

# Run the application
CMD ["flask", "run", "--host=0.0.0.0", "--port=5000"]
