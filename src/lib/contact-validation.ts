export function contactErrors(name:string,email:string):Record<string,string> {
  const errors:Record<string,string>={};
  if(!name.trim()||name.trim().length>100||/[\x00-\x1f\x7f]/.test(name.trim())) errors.name='Enter a name of 1–100 characters.';
  if(email.trim().length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())||/[\x00-\x1f\x7f]/.test(email.trim())) errors.email='Enter a valid email address.';
  return errors;
}
