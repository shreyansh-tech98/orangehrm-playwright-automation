import { test, expect } from '../../../../fixtures/testFixtures.js';
import { faker } from '@faker-js/faker';

test.describe('Context Testing @contextTesting ', () => {

    const employeeData = {};

    const leaveType = 'CAN - Vacation'//'CAN - Personal'
    const fromDate = '2026-10-09'
    const toDate = '2026-10-10'
    const comment = 'Vacation Leave'
    const fromDateminusToDate = new Date(toDate) - new Date(fromDate)  
    const diffDate = String(fromDateminusToDate/(1000 * 60 * 60 * 24))
    const leavePeriod = '2026-01-01 - 2026-31-12'
    const formatLeavePeriod = '2026-01-01 - 2026-12-31'
    const entitlement = '20'
    const imagePath = 'D:/demo/orangehrm-playwright-js/test-data/hrms_profile_pic.jpg';
    const userRole = 'ESS'
    const status = 'Enabled'
    



    test.beforeEach(async ({
        adminDashboardPage,
        adminPimPage,
        employeePages
    }) => {
        test.setTimeout(10 * 60 * 1000);

        // Generate employee data
        let firstName;

        do {
            firstName = faker.person.firstName();
        } while (firstName.length < 5);

        const middleName = faker.person.middleName();
        const lastName = faker.person.lastName();
        const employeeId = String(
            faker.number.int({ min: 10000, max: 99999 })
        );

        const username = firstName;
        const password = `${firstName}@123`;

        console.log('Generated Employee Data:', {
            firstName,
            middleName, 
            lastName,
            employeeId,
            username,
            password
        });

        employeeData.firstName = firstName;
        employeeData.middleName = middleName;
        employeeData.lastName = lastName;
        employeeData.employeeId = employeeId;
        employeeData.username = username;
        employeeData.password = password;
        employeeData.employeeFullName = `${employeeData.firstName} ${employeeData.middleName} ${employeeData.lastName}`;

        await adminDashboardPage.navigateTo('/web/index.php/dashboard/index');
        // Admin creates employee
        await adminDashboardPage.navigateToPIM();

        await adminPimPage.clickAddEmployee();

        await adminPimPage.addEmployee(
            employeeData.firstName,
            employeeData.middleName,
            employeeData.lastName,
            employeeData.employeeId,
            
        );

        await adminPimPage.createEmployeeLoginDetails(
            employeeData.username,
            employeeData.password
        );

        // await expect(adminPimPage.successToast)
        //     .toHaveText('Successfully Saved',{timeout:6*60*1000});

        // Prepare employee context
        await employeePages.goto('/web/index.php/auth/login');
        // await employeePages.pause()
    });

    test.skip('Add Entitlements from admin and apply leave from employee  @contextTesting', async ({       
        employeePages,
        employeeLoginPage,
        employeeDashboardPage,
        employeeLeavePage,
        adminLeavePage,
        adminDashboardPage
    }) => {

        test.setTimeout(3 * 60 * 1000);

        await test.step('Employee logins',async()=>{
            // await this.employeeLoginPage.pause()
            await employeeLoginPage.login(employeeData.username,employeeData.password);
        })        
       
        
       
        await test.step('admin adds leave entitlements for employee',async()=>{
            await expect(employeePages).toHaveURL(/dashboard/);
            await adminDashboardPage.navigateToLeave();
            await adminLeavePage.navigateToEntitlementsAndAddEntitlements()
            
            await adminLeavePage.fillEntitlementForm(employeeData.employeeFullName,leaveType,leavePeriod,entitlement,formatLeavePeriod)
                    
            await adminLeavePage.confirmEntitlementSave()

        })
        
        await test.step('Employee Navigates to the leave entitlements and search leaves',async()=>{
            await employeeDashboardPage.navigateToLeave()
            await employeeLeavePage.navigateToEntitlements()
            await employeeLeavePage.searchLeaveEntitlements(leavePeriod,formatLeavePeriod)

            expect(await employeeLeavePage.getLeaveEntitlements()).toContain(entitlement)
            expect(await employeeLeavePage.getLeaveEntitlements()).toContain(leaveType)

        })
       
        await test.step('Employee apply the leaves',async()=>{
            await employeeLeavePage.navigateToApplyLeave()

            await employeeLeavePage.applyLeave(leaveType,fromDate,toDate,comment)

            const addDaysToIsoDate = (isoDate, days) => {
                const date = new Date(`${isoDate}T00:00:00Z`);
                date.setUTCDate(date.getUTCDate() + days);
                return date.toISOString().slice(0, 10);
            };

            const nextFromDate = addDaysToIsoDate(fromDate, 3);
            const nextToDate = addDaysToIsoDate(toDate, 3);

            await employeeLeavePage.applyLeave(leaveType,nextFromDate,nextToDate,comment)
            
        })                       
        
        await test.step('Admin Navigates to leave list , Search and Approves leave',async()=>{
            await adminLeavePage.navigateToLeaveList()
            await adminLeavePage.searchAndApproveLeave(employeeData.employeeFullName)
        })
       

        await test.step('Employee navigates to the apply leave and checks the remaining leave',async()=>{
            await employeeLeavePage.navigateToMyLeave()
            const data = await employeeLeavePage.getTableData()
            console.log('User Data',data)

            expect(await employeeLeavePage.getLeaveEntitlements()).toContain(diffDate+'.00')  

        })                     
        
    });

    test.skip('Cancel a pending leave requiest',
        async({adminDashboardPage,
        adminLeavePage,
        employeeDashboardPage,
        employeeLeavePage,
        employeeLoginPage,
        employeePages
        })=>{
        
        test.setTimeout(2*60*1000)

        await test.step('Employee logins',async()=>{
            // await this.employeeLoginPage.pause()
            await employeeLoginPage.login(employeeData.username,employeeData.password);
        })        
               
       
        await test.step('admin adds leave entitlements for employee',async()=>{
            await expect(employeePages).toHaveURL(/dashboard/);
            await adminDashboardPage.navigateToLeave();
            await adminLeavePage.navigateToEntitlementsAndAddEntitlements()
            
            await adminLeavePage.fillEntitlementForm(employeeData.employeeFullName,leaveType,leavePeriod,entitlement,formatLeavePeriod)
                    
            await adminLeavePage.confirmEntitlementSave()

        })
        
        await test.step('employee applies for the leave',async()=>{
            await employeeDashboardPage.navigateToLeave()
            await employeeLeavePage.navigateToApplyLeave()
            await employeeLeavePage.applyLeave(leaveType,fromDate,toDate,comment)
        })

        await test.step('admin verifies the pending request',async()=>{
            await adminDashboardPage.navigateToLeave()
            await expect(adminLeavePage.leaveListTable).toBeVisible()

        })
        
        await test.step('employee cancels the leave',async()=>{
            await employeeLeavePage.navigateToMyLeave()
            await employeeLeavePage.cancelLeave(fromDate,toDate)

        })       
        
        await test.step('admin verifies the final state',async()=>{
            await adminLeavePage.navigateToLeaveList()
            await adminLeavePage.searchWithEmployeeName(employeeData.employeeFullName)

            await expect(adminLeavePage.leaveListTable).not.toBeVisible()

        })

    })

    test.skip('Admin rejects the employees leave', async ({
        adminDashboardPage, adminLeavePage , adminPimPage , 
        employeeDashboardPage, employeeLeavePage,employeeLoginPage,employeePages
    })=>{

        test.setTimeout(3*60*1000)

        await test.step('Employee logins',async()=>{
            // await this.employeeLoginPage.pause()
            await employeeLoginPage.login(employeeData.username,employeeData.password);
        })        
               
       
        await test.step('Admin adds leave entitlements for employee',async()=>{
            await expect(employeePages).toHaveURL(/dashboard/);
            await adminDashboardPage.navigateToLeave();
            await adminLeavePage.navigateToEntitlementsAndAddEntitlements()
            
            await adminLeavePage.fillEntitlementForm(employeeData.employeeFullName,leaveType,leavePeriod,entitlement,formatLeavePeriod)

            await adminLeavePage.confirmEntitlementSave()
        })

        await test.step('Employee applies for the leave',async()=>{
            await employeeDashboardPage.navigateToLeave()
            await employeeLeavePage.navigateToApplyLeave()
            await employeeLeavePage.applyLeave(leaveType,fromDate,toDate,comment)
        })

        await test.step('Admin finds the leave', async()=>{
            await adminLeavePage.navigateToLeaveList()
            await adminLeavePage.searchWithEmployeeName(employeeData.employeeFullName)  
            
            await expect(adminLeavePage.leaveListTable).toBeVisible()

        })

        await test.step('Admin Rejects the leave', async()=>{
            await adminLeavePage.rejectEmployeesLeave(employeeData.employeeFullName)
            await adminLeavePage.searchWithEmployeeName(employeeData.employeeFullName)

            await expect(adminLeavePage.toast.last()).toHaveText('No Records Found')
        })

        await test.step('Employee Verifies the Result',async()=>{
            await employeeLeavePage.navigateToMyLeave()
            console.log(await employeeLeavePage.getTableData())
            expect((await employeeLeavePage.getTableData())[0].Status).toContain('Rejected')
        })

    })

    test.skip('Admin uploads employee photo and employee verifies it',
         async ({
            adminDashboardPage,adminPimPage,employeeLoginPage,employeeDashboardPage,employeePimPage            
        }) => {
            
            let adminUploadedSrc = ''
            
            await test.step('Admin creates employee with photo', async () => {
                await adminDashboardPage.navigateToPIM()     
                await adminPimPage.searchEmployeeByName(employeeData.employeeFullName)         
                await adminPimPage.editEmployeeByName(employeeData.firstName)
                await adminPimPage.clickOnImageArea()
                await adminPimPage.uploadEmployeePhoto(imagePath)
                adminUploadedSrc = await adminPimPage.getNewSrcAttributeFromAdmin()
               
            });

            await test.step('Employee logs in using a separate context', async () => {
                await employeeLoginPage.login(employeeData.username,employeeData.password);
            });

            await test.step('Employee verifies the profile photo', async () => {
                await employeeDashboardPage.navigateToMyInfo()   
                await employeePimPage.verifyEmployeesUploadedImg(adminUploadedSrc)
                
            });
    });

    test.skip('Employee aplies for leave -> Admin downloads the leave list CSV',
        async({
            adminDashboardPage,adminPimPage,employeeLoginPage,employeeDashboardPage,
            employeePimPage,employeePages,employeeLeavePage,adminLeavePage
        })=>{

            await test.step('Employee Logins with admin created creadentials',async()=>{
                await employeeLoginPage.login(employeeData.username,employeeData.password)
            })

            await test.step('Admin adds leave entitlements for employee',async()=>{
                await expect(employeePages).toHaveURL(/dashboard/);
                await adminDashboardPage.navigateToLeave();
                await adminLeavePage.navigateToEntitlementsAndAddEntitlements()
                
                await adminLeavePage.fillEntitlementForm(employeeData.employeeFullName,leaveType,leavePeriod,entitlement,formatLeavePeriod)

                await adminLeavePage.confirmEntitlementSave()
            })

            await test.step('Employee applies for the leave',async()=>{
                await employeeDashboardPage.navigateToLeave()
                await employeeLeavePage.navigateToApplyLeave()
                await employeeLeavePage.applyLeave(leaveType,fromDate,toDate,comment)
            })

            await test.step('Admin navigates to leave and searchs the latest leave of the employee',async()=>{
                await adminLeavePage.navigateToLeaveList()
                await adminLeavePage.searchWithEmployeeName(employeeData.employeeFullName)  
                
                await expect(adminLeavePage.leaveListTable).toBeVisible()
            })            


    })

    test.skip('Admin adds the user and employee checks the permission',
        async({adminDashboardPage,adminPage,
            employeeLoginPage,employeeDashboardPage
            })=>{

            const username  = employeeData.username+' B'
            console.log(`ESS user ${username}  password ${employeeData.password}`)

            await test.step('Admin Create the user',async()=>{
                await adminDashboardPage.navigateToAdmin()
                await adminPage.clickAddUser()
                await adminPage.fillUserDetails(userRole,employeeData.employeeFullName,status,username,employeeData.password)                                
            })

            await test.step('Admin Verifies the Created User',async()=>{
                await adminPage.searchUserByUsername(username)
                await expect(adminPage.userTableRows.first()).toBeVisible()                
                expect(await adminPage.userTableRows.getByRole('cell').allInnerTexts()).toContain(username)

            })

            await test.step('Employee Logs in',async()=>{
                await employeeLoginPage.login(employeeData.username,employeeData.password)
            })
        }   
    )

    test.skip('Employee creates the Timesheet',
        async({adminDashboardPage,adminLeavePage,adminTimePage,
            employeeLoginPage,employeeDashboardPage,employeeTimesheetPage                     
        })=>{

        await test.step('Employee logins',async()=>{
            await employeeLoginPage.login(employeeData.username,employeeData.password)
        })

        await test.step('Employee navigates to time and creates the timesheet',async()=>{
            await employeeTimesheetPage.navigateToTime()
            await employeeTimesheetPage.editTimeSheet()
            
            await employeeTimesheetPage.creatTimesheet()
            
        })

        await test.step('Employee submits the final timesheet',async()=>{
            await employeeTimesheetPage.submitFinalTimesheet()
        })

        await test.step('Admin navigates to time and approves the timesheet',async()=>{
            await adminDashboardPage.navigateToTime()
            await adminTimePage.searchByEmployeeName(employeeData.employeeFullName)
        })

    })

    test('Employee Edits the timesheet before submission',async({adminDashboardPage,adminLeavePage,adminTimePage,
            employeeLoginPage,employeeDashboardPage,employeeTimesheetPage})=>{
                
        await test.step('Employee logins',async()=>{
                await employeeLoginPage.login(employeeData.username,employeeData.password)
        })

        await test.step('Employee navigates to time and creates the timesheet',async()=>{
            await employeeTimesheetPage.navigateToTime()
            await employeeTimesheetPage.editTimeSheet()
            
            await employeeTimesheetPage.createTimesheet()
            await employeeTimesheetPage.saveTimesheet()

            //add another timesheet
            // Saving returns to the read-only timesheet view, so reopen edit mode
            // before attempting to add another row.
            await employeeTimesheetPage.editTimeSheet()
            await employeeTimesheetPage.createTimesheet({
                projectName: 'ACME Ltd - ACME Ltd',
                activityName: 'Demonstration',
                addRows: 2
            })     
            // await employeeTimesheetPage.saveTimesheet()       

            await employeeTimesheetPage.createTimesheet({
                projectName: 'Fresh Books Software Ltd - Fresh Books Software Ltd - Phase I',
                activityName: 'Bug Fixes',
                addRows: 3,
                hours:['4','6','2','','6','4','4']
            })

            await employeeTimesheetPage.saveTimesheet()
            
        })

        await test.step('Employee edits the timesheet before submission',async()=>{
            await employeeTimesheetPage.editTimeSheet()
            
        })

    

    })

});
