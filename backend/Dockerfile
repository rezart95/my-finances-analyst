FROM python:3.12-slim

WORKDIR /app

# curl is required by Coolify's container healthcheck.
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

RUN useradd --system --create-home --uid 10001 app

COPY . .

EXPOSE 8000

# Starts as root only to chown the saved_files volume, then runs uvicorn as "app".
CMD ["python", "docker-entrypoint.py"]
