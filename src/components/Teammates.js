import React from 'react';
import '../styles/Cards.css';

// The people something was built with, each as @name, linked to the person's
// own page, read as "@A and @B" or "@A, @B and @C".
const Teammates = ({ people }) =>
    people.map((person, i) => (
        <React.Fragment key={person.name}>
            {i > 0 && (i === people.length - 1 ? ' and ' : ', ')}
            <a className="card-person text-link" href={person.url} target="_blank" rel="noreferrer">
                @{person.name}
            </a>
        </React.Fragment>
    ));

export default Teammates;
