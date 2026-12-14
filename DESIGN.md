# Addis Eats — Design

## 1  Purpose and scope
A homeowner reeuests a repair, a tecnician will be assigned to the task, the homewoner can follow the status of his request and the technician can update the status of the assigned job.
the API will support three roles:
- Homeowners:- create repair requests, add photos, review quotes and accept one.
- Technicians:- maintain a skills profile, find open requests, submit quotes and update the status of assigned work.
- Administrators:- oversee users and requests.

## 2  Data model
an ER diagram, entities, invariants
## 3  API contract
one table of every endpoint
## 4  Architecture
a layer diagram and a module graph
## 5  Cross-cutting concerns
auth, errors, logging, config — one line each
## 6  Decisions
five records, each four lines
## 7  Known divergences

where the code differs from this document