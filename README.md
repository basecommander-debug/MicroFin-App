# MicroFin App — Complete Functional Prototype

This build contains a working mobile-first microfinance workflow:
- Role-based demo login
- Customer onboarding
- Loan applications
- Approval/rejection
- Disbursement
- Active loans
- Payment recording
- Collection screen
- Portfolio/collection/disbursement reports
- Staff/security screen
- Local browser persistence
- Responsive Android-friendly interface

Demo accounts:
- admin / 1234
- officer / 1111
- cashier / 2222

## CRITICAL PRODUCTION SECURITY WARNING
This is a functional prototype, NOT a production financial system. Data is stored in browser localStorage and is not encrypted or synchronized between devices.

Do not enter real customer IDs, banking details, passwords, or sensitive financial information.

A production MicroFin deployment should replace localStorage with:
1. Secure HTTPS backend/API
2. PostgreSQL or another properly secured database
3. Argon2/bcrypt password hashing
4. Short-lived sessions + refresh-token rotation
5. Role-based server-side authorization
6. Encryption at rest and in transit
7. Immutable audit logs
8. Encrypted backups and recovery testing
9. Rate limiting and brute-force protection
10. Device/session revocation
11. Secure document storage
12. Input validation and CSRF protection
13. Monitoring and incident response
14. Proper Jamaican regulatory/compliance review before live use

## Free path
This prototype can be hosted as a static web app at no software-builder cost. For real operations, a secure backend must be added before production use.
