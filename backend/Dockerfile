FROM python:3.12-slim

WORKDIR /app

# mysqlclient (in requirements.txt) needs these to build from source if no
# prebuilt wheel matches this platform/Python combo. curl is required by
# Coolify's container healthcheck.
RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        build-essential \
        default-libmysqlclient-dev \
        pkg-config \
        curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
