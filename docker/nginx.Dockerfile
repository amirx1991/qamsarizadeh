ARG DOCKER_REGISTRY=docker.arvancloud.ir/library

FROM ${DOCKER_REGISTRY}/nginx:1.27-alpine

RUN rm -f /etc/nginx/conf.d/default.conf
COPY docker/nginx/nginx.conf /etc/nginx/templates/default.conf.template

EXPOSE 80
