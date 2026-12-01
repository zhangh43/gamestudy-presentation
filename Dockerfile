FROM nginx:stable-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY lesson1/ /usr/share/nginx/html/lesson1/
COPY lesson2/ /usr/share/nginx/html/lesson2/
COPY lesson3/ /usr/share/nginx/html/lesson3/
COPY lesson4/ /usr/share/nginx/html/lesson4/
COPY lesson5/ /usr/share/nginx/html/lesson5/
COPY lesson6/ /usr/share/nginx/html/lesson6/
COPY lesson7/ /usr/share/nginx/html/lesson7/
COPY lesson8/ /usr/share/nginx/html/lesson8/
COPY lesson9/ /usr/share/nginx/html/lesson9/
COPY shared/ /usr/share/nginx/html/shared/
