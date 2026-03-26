FROM httpd:2.4-alpine

# Copy website files to Apache htdocs
COPY ./html/ /usr/local/apache2/htdocs/

# (Optional) Copy custom Apache config
# COPY ./httpd.conf /usr/local/apache2/conf/httpd.conf

EXPOSE 80

CMD ["httpd-foreground"]
