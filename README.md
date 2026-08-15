To run this locally you can use live server or run the following command in you termnial:

`python3 -m http.server 8000`

Then go to your browser and past the link below.:

http://localhost:8000



if there is an error saying that this port is already in use then:


in mac os:
do--> 
`lsof -i :8000`
you will see the process number. 
then do --> 
`kill <process number>`