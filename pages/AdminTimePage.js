import { expect  } from "@playwright/test";

import { BasePage } from "./BasePage";
import { th, tr } from "@faker-js/faker";


export class AdminTimePage extends BasePage {
    constructor(page){
        super(page) 
        this.timeSheetsMenu = page.getByText('Time',{exact:true})
        this.form = page.locator('.oxd-form-row')
        this.employeeNameInput = this.form.filter({has:page.getByText('Employee Name',{exact:true})}).locator('input')

        this.container = page.locator('.orangehrm-card-container')
        this.viewButton = this.container.getByRole('button',{name:'View',exact:true})
        this.editButton = this.container.getByRole('button',{name:'Edit',exact:true})

        this.header = page.locator('.oxd-table-header')
        this.headerRow = this.header.getByRole('row')
        this.headerCells = this.headerRow.getByRole('columnheader')

        this.table = page.locator('.oxd-table-card')
        this.tableRows = this.table.getByRole('row')

        
        this.textArea = this.container.getByRole('textbox')
        this.listbox = this.container.getByRole('listbox')        

        this.approveButton = this.container.getByRole('button',{name:"Approve",exact:true})
        this.rejectButton = this.container.getByRole('button',{name:"Reject",exact:true})


    }


    async editTimeSheet(){
        await this.editButton.click()
        await expect(this.page).toHaveURL(/editTimesheet/)

    }


    async getTableData(){

        await expect(this.header).toBeVisible()

        const header = await this.headerCells.allInnerTexts()

        const rows = await this.tableRows.all()
        const tableData = []

        for (const row of rows) {
            const cells = await row.getByRole('cell').allInnerTexts()
            tableData.push(cells)
        }

        return { header, tableData }    

    }

    async searchByEmployeeName(employeeName){
        await this.employeeNameInput.fill(employeeName)
        await this.listbox.getByText(employeeName).click()

        await this.viewButton.click()

        await this.approveButton.waitFor({state:'visible'})
        await this.textArea.click()
        await this.textArea.fill('Your timesheet has been approved.')
        await this.approveButton.click()

        await expect(this.approveButton).not.toBeVisible()


        console.log('getTableData',await this.getTableData())


    }

}