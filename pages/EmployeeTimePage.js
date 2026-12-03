import { expect } from "@playwright/test";
import { BasePage } from "./BasePage";


export class EmployeeTimePage extends BasePage {
     constructor(page){
        super(page)
        this.timeSheetsMenu = page.getByText('Time',{exact:true})
        this.form = page.locator('.oxd-form-row')
        this.employeeNameInput = this.form.filter({has:page.getByText('Employee Name',{exact:true})}).locator('input')
        this.viewButton = page.getByRole('button',{name:'View',exact:true})
        this.editButton = page.getByRole('button',{name:'Edit',exact:true})

        this.table = page.getByRole('table')
        this.tableBody = this.table.locator('tbody')
        this.rows = this.tableBody.getByRole('row')

        this.listBox = page.getByRole('listbox')   
        this.saveButton = page.getByRole('button',{name:'Save'})   
        this.submitButton = page.getByRole('button',{name:'Submit'})          

    }


    async navigateToTime(){
        
        await this.timeSheetsMenu.click()
        await expect(this.page).toHaveURL(/viewMyTimesheet/)

    }

    async editTimeSheet(){
        await this.editButton.click()
        await expect(this.page).toHaveURL(/editTimesheet/)
        
    }

    async createTimesheet(options = {}){
        const {
            projectName = 'Apache Software Foundation - ASF - Phase 1',
            activityName = 'QA Testing',
            hours = ['10','6','11','12','9','10','10'],
            addRows = 1
        } = options

        // The table includes a trailing "add row" control. Select only rows
        // that contain inputs; its index is not an editable timesheet-row index.
        const editableRows = this.rows.filter({ has: this.page.locator('input') });
        await expect(editableRows.first()).toBeVisible();

        const currentRowCount = await editableRows.count();
        const rowsToAdd = Math.max(0, addRows - currentRowCount);

        for (let index = 0; index < rowsToAdd; index++) {
            const expectedRowCount = currentRowCount + index + 1;
            await this.rows.last().getByRole('button').click();
            await expect(editableRows).toHaveCount(expectedRowCount);
        }

        // Fill the newest editable row rather than the trailing add-row control.
        const cells = editableRows.last().getByRole('cell');
        const totalCells = await cells.count();

        for (let cell = 0; cell < totalCells; cell++) {
            const cellElement = cells.nth(cell);
            const cellInput = cellElement.locator('input');

            if (cell === 0) {
                await cellInput.fill(projectName.slice(0, 4));
                await this.listBox.getByText(projectName).click();
            } else if (cell === 1) {
                await cellElement.locator('.oxd-select-text-input').click();
                await this.listBox.getByText(activityName).click();
            } else if (cell < 9) {
                await cellInput.fill(hours[cell - 2]);
            }
        }

                            
        
    }
    
    async saveTimesheet(){
        await expect(this.page).toHaveURL(/editTimesheet/)
        await this.saveButton.click()
        // await expect(this.editButton).toBeVisible()
    }

    async submitFinalTimesheet(){
        await expect(this.page).toHaveURL(/viewMyTimesheet/)
        await this.submitButton.click()
        await expect(this.editButton).toBeVisible()
    }

}
