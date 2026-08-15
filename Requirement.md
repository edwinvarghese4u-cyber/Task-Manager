Task manager

## Goal 
Daily Task manager and Project management tool .
- to monitor the daily task and status of the project .

I need basic task management application.
Organisation structure ;
1. 7 employees, (employee view alone)
2. 3 Partners
3. Interns (5 interns)
4. 3 Project managers 

## Current Proejct  Cycle  
- current practice :
Client name >> Project Category >> Milestones>> Tasks 

Example;
1. Glade sports hub (client name)
2. project name 1. - Glade July 2026 MIS  
3. Employee assigned - Empkoyee A 
4. Series of steps or tasks to be completed by the employee 
5. Then Accounting books closed .
6. Books reviewed by the Manager 1 .
7. MIS prepartaion by another employee 
8. After MIS preparation - Review by another manager .
9. Finally MIS meeting scheduled .
10. Then MIS meeting conducted and project is closed 

## Project Categories
1. Accounting
2.Audit
3.Consulting
4.GST Filing
5.TDS Filing 
6.Income tax return filing

A client may fall into multiple categories .
Example: Glade Sports hub - will have accounting works and then consulting .
When books are closed only then consulting will start 
But for some other clients there will be only consulting project direclty and no accounting .
Different milestones be created for each client .


## Project Convention 
A project is presently created by the HR employee for each Client . 
For example Glade MIS June 2026 . This has to be recurring project for several months. This has to run every month . There should be an optiion to select for how many months this project should be auto generated . Based on this a poejct must be created at the start of the month . 


Every morning, there is a morning meeting between the partners and the manager discussing the task that needs to be done for a particular project .
- all these different categories of work will be done by different employees. 
- for example, GST category work for late LLC will be done by the GST team  employee A.
- in the morning meeting, we will allocate task to an employee depending upon different projects. 
- this task has go to this particular employees page. 
- The employee will login into this particular application which is hosted in Web using a particular employee code or employee ID.
- For interns there should be separate IDS titled interns . Because interns will be replaced every three months. They will keep on changing so we will hand over the intern id but name will be unique . Name has to be assigned in order to identify the tag . By default we can create 5 intern ids . Intern 1 can log in using one id and then input their name and password . So name would keep on changing so that everytime i need to create a new id for each intern .
- When employee logs in , he must be able to see the list of task assigned to him, and once he click the task, he should be able to accept or reject the task .
Once the task is accepted, it should come to his particular day calendar . 
For example, the partner has allocated for two hours. 
Then the employee can adjust the two hours. 
The user  should be able to adjust the date and time by dragiing the icon across the dys or hours in a day .   just like in Google calendar timeslots he should be able to fill in each hour of the particular day the task. 

- Also, the employee should be able to create a new task out of his own liking, which are not assigned, but task he has created or committed.
- All these tasks which are assigned to the employee as well as task created by him should be visibile to admin level employees which are Managers/Partners/HR.
- Employee/ intern should be able to see only their assigned task and activites .

- Once the task has been accepted by the employee the employee should be able to adjust the particular task according to his day schedule. 
- while assigning a task to a particular employee, the partner of Manager should be able to flag the task as the highest priority item and highest priority item should be displayed first in the inbox view of the employee .
- A place holder should be visibie in the task created so that the employee can see who has assigned the task and when and what is the expected deadline .

## Employee View :(feature list)
- First the inbox should be dsiplayed like a side tab  ranked by the highest priority item and the pending tasks .
- Next would be the calendar for a particular week, and if you click on any particular day, it should go into the day just like apple reminders app.
It should be  divided into the working hours.
- Additonal view :  simple kanban view based on pending task , in progess , completed , manager review , partner review . 
- If an employee is task on a task he should be able to mark the task and mention the problem and assign to the relevant manager . It should be marked as escalation .
- There should be two levels of escalations . Level 1 escalation to Manager and level 2 esaclation to Partner . 
- Employee should be able to rasie the escalations to level 1 or level 2. An option should be available .


So, if a task exceeds the normal day normal, it should be shown as pending / in progess the next day and employee should be able to resume the task in the next day .
- Once a task is completed he should mark it as complete .Then the completed task should be send to the manager view for review and for the employee it should be shown as Manger review pending .
- When a amanger is logged in he should be able to see the noraml just like the view available to employees but a separate section for tasks which are pending for review should be there. 
- Once the manager reviews the task he should be able to add comments for the task/project and this should be send back to the employee who was working on in or to any other employee if the need might be .
- There shoould be separate section to save the manager review comments for each project .
- There should be a feature to create a task also add notes , or steps which might help the employees in executing the project .

- At the end of the week report has to be generated in pdf and excel regarding the work done by the employee in what all projects he has  worked the total hours taken by him, just like a timesheet report.
This the partners and managers should be able to view from different views:
 - Based on Client
 - Based on Project 
 _ based on Employee 
 - Based on Intern 
 - Based on tasks 


- For the partner and the manager, the administrator view should be available and in this , a partner or an manager, select a particular project/client, you should be able to see all the projects in this particular client like a Mind map, and who all are working in a particular project. 
The status employees working et cetera.
- Once the miletstones are completed along with all task the project should be archived subject to partner/mmaanger approval .

For morning meetings, we will be looking at employee task, so what are the task pending on any day, that should be discussed in the morning.
A view for should also be available.

## Additional Integration and features 
 1. -  should also be integrated with telegram so where when I message in the telegram, the project name, I should be able to know the status from my mobile phone.
 - presently there is no transparency in knowing the statis of the work .Also see any manager or partner comments regarding the work .
2. There should be view for the HR human resource manager where he will be able to allocate leaves, so if an employee has been marked as absent or leave, it should come in the timesheet report if he has been marked absent, then he should not be able to fill the timesheet.
3. Also, the HR should be able to clearly differentiate between the employees working from office on a particular day as well as working from home on a particular day, so they should be this. 
4. A particular employee should also be able to transfer task to another employee if he is loaded with a lot of task for a particular day, so this should be shown as a task transferred from employee a  to employee B and they should be available in employee B page inbox .
5. An  option to create recurring task . Every monday / every day etc . 
6. An option to create recurring projects .
7. For each client we should be able to desgin the Flow (template )and once flow is created this has to be recurring .Either monthly or day wise depending upon the selection .
8. To set the workflow - these options should be available for admin level .
 Example ;Client A workflow : Bookclosure - MIS - MIS meeting
    Client B workflow : EVery monday Receviable workings - reporting - Month end MIS meeting .

