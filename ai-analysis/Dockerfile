FROM python:3.11-slim

# Cài dependency cần thiết cho Prophet
RUN apt-get update && apt-get install -y \
    build-essential \
    curl \
    libopenblas-dev \
    liblapack-dev \
    gfortran \
    libffi-dev \
    libglib2.0-0 \
    libgl1 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY app/ /app
COPY app/requirements.txt .

RUN pip install --upgrade pip
RUN pip install --no-cache-dir -r requirements.txt

EXPOSE 5000
CMD ["uvicorn", "data:app", "--host", "0.0.0.0", "--port", "5000"]
