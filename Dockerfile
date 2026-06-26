# Dockerfile for Maintenance Management System
FROM frappe/bench:latest

# Set working directory
WORKDIR /home/frappe/frappe-bench

# Copy the app
COPY . apps/maintenance_management

# Switch to frappe user
USER frappe

# Install the app dependencies
RUN cd apps/maintenance_management && \
    pip3 install -e .

# Expose ports
EXPOSE 8000-8005 9000-9005 6787

# Set up the site and install app
CMD ["/bin/bash"]
