// JavaScript Document
function validate1()
{
	
	var name = document.contact.name.value;
	//var email = document.contact.email.value;
	//var phone = document.contact.phone.value;
	var description = document.contact.description.value;
	//var type = document.get_a_quote.type.value;
	//var captcha = document.getElementById('6_letters_code').value;
	
	
		if(name =="" )
		{
			alert('Please Enter Full Name!');
			return false;
		}
		/*if(email == "")
		{
			alert('Please Enter E-mail Address!');
			return false;
		}
		 if(!email.match(/[a-zA-Z\.\@\d\_]/)) 
		{
           alert('Invalid e-mail address.'); 
		   return false;
        }
		
		if (!emailCheck (email) )
		{
			return false;
		}*/
		/*if(phone =="" )
		{
			alert('Please Enter Phone Number!');
			return false;
		}*/
		if(description =="" )
		{
			alert('Please Describe comments/queries in a few sentences!');
			return false;
		}
			
		
			
		/*if(captcha =="")
		{
			alert('Please Enter Security!');
			return false;
		}*/	
	
	return true;
	
}

