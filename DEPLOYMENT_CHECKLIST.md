# 🚀 Zoho CRM Integration - Deployment Checklist

## Pre-Deployment Setup

### ✅ 1. Zoho Account Configuration

- [ ] Zoho CRM account is active and accessible
- [ ] User has admin/API permissions in Zoho CRM
- [ ] Zoho CRM Contacts module is configured
- [ ] Required fields in Contacts are set up correctly
- [ ] No restrictive workflow rules that block contact creation

### ✅ 2. Zoho API Credentials

- [ ] Created Server-based Application in Zoho API Console
- [ ] Noted down Client ID
- [ ] Noted down Client Secret
- [ ] Refresh token is valid: `1000.58819b8d4baffacc5e79b6536a879f38.919ee292999317a1bc2954dc0ea5a156`
- [ ] OAuth scope includes `ZohoCRM.modules.ALL`

### ✅ 3. Environment Configuration

**Development (.env.local)**
- [ ] Added `ZOHO_CLIENT_ID`
- [ ] Added `ZOHO_CLIENT_SECRET`
- [ ] Added `ZOHO_REFRESH_TOKEN`
- [ ] Added `ZOHO_API_DOMAIN=https://www.zohoapis.in`
- [ ] Added `ZOHO_ACCOUNTS_URL=https://accounts.zoho.in`

**Production**
- [ ] Added same variables to production environment
- [ ] Verified correct data center URLs for production
- [ ] Secured environment variables (not in code)

### ✅ 4. Code Review

- [ ] Reviewed `src/lib/zoho.ts` implementation
- [ ] Verified field mappings are correct
- [ ] Checked error handling logic
- [ ] Reviewed token refresh mechanism
- [ ] Confirmed API endpoints are correct

---

## Testing Checklist

### ✅ 5. Local Testing

**Connection Test**
- [ ] Visited `/admin/zoho-test`
- [ ] Clicked "Test Zoho Connection"
- [ ] Received success response
- [ ] Verified token is being generated

**Manual Sync Test**
- [ ] Completed CRM Intake form (if not already done)
- [ ] Clicked "Sync to Zoho CRM" button
- [ ] Received success response with contact ID
- [ ] Verified contact exists in Zoho CRM

**Form Submission Test**
- [ ] Filled out CRM Intake Form with test data
- [ ] Submitted form successfully
- [ ] Form saved to local database
- [ ] Console shows Zoho sync success
- [ ] Verified new contact in Zoho CRM
- [ ] Checked all fields mapped correctly

**Update Test**
- [ ] Submitted form again with same email
- [ ] Verified contact was updated (not duplicated)
- [ ] Confirmed updated fields in Zoho CRM

**Error Handling Test**
- [ ] Temporarily set invalid credentials
- [ ] Submitted form
- [ ] Verified form still succeeds (graceful failure)
- [ ] Restored valid credentials

### ✅ 6. Field Mapping Verification

Verify these fields in Zoho CRM:
- [ ] First Name populated correctly
- [ ] Last Name populated correctly
- [ ] Full Name populated correctly
- [ ] Email is correct
- [ ] Phone is correct
- [ ] Account Name (if provided)
- [ ] Mailing Street (billing address)
- [ ] Other Street (shipping address)
- [ ] Tax Treatment (GST, if applicable)
- [ ] Contact Role (user type)
- [ ] Lead Source (discovery source)
- [ ] Description (combined info)

### ✅ 7. Edge Cases

- [ ] Test with Individual user type
- [ ] Test with Startup user type (GST required)
- [ ] Test with Industry/Corporation (GST required)
- [ ] Test with Academia/University
- [ ] Test with Vendor
- [ ] Test with Other user type
- [ ] Test with "Other" discovery source
- [ ] Test with very long names
- [ ] Test with special characters
- [ ] Test with international phone numbers

---

## Deployment Checklist

### ✅ 8. Pre-Deployment

- [ ] All tests passed locally
- [ ] Code committed to repository
- [ ] Environment variables documented
- [ ] Backup of database taken
- [ ] Rollback plan prepared

### ✅ 9. Deployment Steps

- [ ] Deploy code to production
- [ ] Set production environment variables
- [ ] Verify environment variables are loaded
- [ ] Restart production application
- [ ] Check application logs for errors
- [ ] Verify no breaking changes to existing features

### ✅ 10. Post-Deployment Testing

**Immediate Tests (within 15 minutes)**
- [ ] Visit production site
- [ ] Test CRM Intake Form submission
- [ ] Verify data saved to production database
- [ ] Check Zoho CRM for new contact
- [ ] Test admin test page (`/admin/zoho-test`)
- [ ] Review application logs

**Extended Tests (within 24 hours)**
- [ ] Monitor error logs
- [ ] Check Zoho API usage/limits
- [ ] Verify multiple form submissions
- [ ] Test with different user types
- [ ] Confirm no duplicate contacts created

### ✅ 11. Monitoring

**First Week**
- [ ] Daily check of application logs
- [ ] Daily verification of Zoho sync success rate
- [ ] Monitor Zoho API usage limits
- [ ] Check for any error patterns
- [ ] Verify contact data quality in Zoho

**Ongoing**
- [ ] Weekly review of sync success rate
- [ ] Monthly Zoho API usage review
- [ ] Quarterly credential rotation (security)
- [ ] Regular token validity checks

---

## Documentation Checklist

### ✅ 12. Documentation

- [ ] `ZOHO_SETUP_GUIDE.md` reviewed and accurate
- [ ] `ZOHO_CRM_INTEGRATION.md` updated if needed
- [ ] `README_ZOHO.md` reflects current state
- [ ] Team trained on troubleshooting
- [ ] Support documentation updated
- [ ] API credentials stored securely

### ✅ 13. Knowledge Transfer

- [ ] Team aware of integration
- [ ] Access to Zoho API Console documented
- [ ] Troubleshooting guide shared
- [ ] Contact person identified for Zoho issues
- [ ] Escalation path defined

---

## Security Checklist

### ✅ 14. Security Review

- [ ] `.env.local` not committed to repository
- [ ] `.env` file in `.gitignore`
- [ ] Production credentials different from dev (if possible)
- [ ] Credentials stored in secure vault
- [ ] Only necessary team members have access
- [ ] Test endpoints restricted to admins only
- [ ] API scope limited to required permissions
- [ ] Token refresh working correctly
- [ ] No credentials in client-side code
- [ ] Logs don't expose sensitive data

---

## Maintenance Checklist

### ✅ 15. Regular Maintenance

**Monthly**
- [ ] Review sync success rate
- [ ] Check Zoho API limits
- [ ] Verify token is refreshing correctly
- [ ] Review error logs
- [ ] Test manual sync functionality

**Quarterly**
- [ ] Review and update documentation
- [ ] Test disaster recovery (manual sync)
- [ ] Verify field mappings still correct
- [ ] Check for Zoho API updates
- [ ] Review security practices

**Yearly**
- [ ] Rotate refresh token
- [ ] Review OAuth scopes
- [ ] Audit API usage patterns
- [ ] Update integration if Zoho API changes
- [ ] Review and optimize field mappings

---

## Troubleshooting Reference

### Common Issues and Solutions

| Issue | Solution |
|-------|----------|
| Connection test fails | Verify credentials in environment variables |
| Token refresh fails | Check Client ID/Secret and refresh token |
| Contact not created | Review Zoho required fields and permissions |
| Duplicate contacts | Check email matching logic |
| Sync slow | Review token caching, check network |
| Fields not mapping | Update `mapCRMIntakeToZohoContact` function |

---

## Emergency Contacts

**Zoho Support**
- Support: https://help.zoho.com/portal/en/community/zoho-crm
- API Console: https://api-console.zoho.in/

**Internal Contacts**
- Developer: [Name/Email]
- DevOps: [Name/Email]
- Zoho Admin: [Name/Email]

---

## Rollback Plan

### If Integration Fails

1. **Immediate Action**
   - [ ] Check application logs
   - [ ] Test connection endpoint
   - [ ] Verify environment variables

2. **If Unfixable Immediately**
   - [ ] Form submissions still work (by design)
   - [ ] Can manually sync later using `/api/zoho/sync-contact`
   - [ ] No data loss - all in database

3. **Complete Rollback** (if necessary)
   - [ ] Comment out Zoho sync in `src/app/api/crm-intake/route.ts`
   - [ ] Deploy without Zoho integration
   - [ ] Fix issues in development
   - [ ] Re-test thoroughly
   - [ ] Deploy again

---

## Success Metrics

### Key Performance Indicators

- **Sync Success Rate**: Target > 99%
- **Sync Time**: Target < 2 seconds
- **Error Rate**: Target < 1%
- **User Impact**: Zero (form works regardless)

### Tracking

- [ ] Set up logging for sync success/failure
- [ ] Monitor API response times
- [ ] Track error patterns
- [ ] Review user feedback

---

## Sign-Off

### Development Team
- [ ] Developer: _________________ Date: _________
- [ ] Code Reviewer: _____________ Date: _________
- [ ] QA Tester: ________________ Date: _________

### Operations Team
- [ ] DevOps: ___________________ Date: _________
- [ ] Security: _________________ Date: _________

### Business Team
- [ ] Product Owner: ____________ Date: _________
- [ ] Stakeholder: ______________ Date: _________

---

## Notes

Additional notes or observations:

```
_________________________________________________________________

_________________________________________________________________

_________________________________________________________________

_________________________________________________________________
```

---

## Deployment Status

**Status**: ⬜ Ready / ⬜ In Progress / ⬜ Complete / ⬜ Issues

**Deployed By**: _________________

**Deployment Date**: _____________

**Production URL**: ______________

**Zoho CRM URL**: ________________

---

**✅ All items checked = Ready for production! 🚀**
