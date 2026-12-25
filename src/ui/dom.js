export const $ = id => document.getElementById(id);

// Runs act(button) for clicks on the buttons inside an element
export const onButton = (box, act) => box.addEventListener('click', e => {
  const button = e.target.closest('button');
  if (button) act(button);
});

export const press = (box, isOn) => {
  for (const button of box.children) button.setAttribute('aria-pressed', isOn(button));
};
