ARG BUILD_FROM
FROM $BUILD_FROM

RUN apk add --no-cache python3 tzdata

COPY app /app

ENV CAMBUSA_DATA=/data
CMD ["python3", "-u", "/app/server.py"]
