FROM python:3.13.17-slim@sha256:d98cc29d3266e535dd9da1099688d9cb3ca4753813571e071763d17725460962
WORKDIR /app
COPY api-requirements.txt .
RUN python -m pip install --no-cache-dir -r api-requirements.txt
COPY service.py .
RUN python service.py model.joblib
ENV PYTHONUNBUFFERED=1
USER 65532:65532
EXPOSE 8000
CMD ["python", "-m", "uvicorn", "service:app", "--host", "0.0.0.0", "--port", "8000"]
