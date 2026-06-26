from setuptools import setup, find_packages

with open("README.md", "r") as fh:
    long_description = fh.read()

setup(
    name="maintenance_management",
    version="0.0.1",
    author="Your Company",
    author_email="support@yourcompany.com",
    description="Maintenance Management System for Restaurant Chain",
    long_description=long_description,
    long_description_content_type="text/markdown",
    url="https://github.com/yourusername/maintenance_management",
    packages=find_packages(),
    classifiers=[
        "Programming Language :: Python :: 3",
        "License :: OSI Approved :: MIT License",
        "Operating System :: OS Independent",
    ],
    python_requires='>=3.6',
    install_requires=[
        "frappe"
    ]
)
