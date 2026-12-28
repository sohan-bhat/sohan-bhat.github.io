# Four conjectures of Merca on the number of divisors modulo 4

### Author

Sohan Bhat

### Published

December 22, 2026

Abstract In 2022 Merca published seven conjectures about when the number of divisors of an integer is divisible by $4$ or by a higher power of $2$. Three of them were proved by Craig and Merca. This paper settles the other four and shows that two are true and two are false. A corrected statement is also proved for one of the false conjectures.

## 1. The conjectures

Let $\sigma_0(N)$ be the number of positive divisors of $N$. For example, $\sigma_0(12)=6$.

Sometimes $\sigma_0(N)$ is divisible by $4$ for every $N$ in a whole sequence. Take the numbers $72n+33$ for $n=0,1,2,3$, which are $33$, $105$, $177$ and $249$. They have $4$, $8$, $4$ and $4$ divisors, and the pattern never breaks, as shown below.

Merca [\[2\]](#ref-2) looked for sequences of this kind. Let $r$ be $1$, $3$, $5$ or $7$, and let $p$ be an odd prime. Definition 1 of [\[2\]](#ref-2) calls $B_{r,p}$ the set of integers $\beta$ with $0\le\beta<p^2$ such that

$$\sigma_0\bigl(8(p^2n+\beta)+r\bigr)\equiv0\pmod4\quad\text{for all } n\ge0.$$

In the example above, $72n+33=8(9n+4)+1$, so the pattern says that $4$ belongs to $B_{1,3}$.

Craig and Merca [\[1\]](#ref-1) proved Conjecture 7 of [\[2\]](#ref-2), which contains Conjectures 1 and 6. This paper settles the remaining four. Here they are with the formulas of [\[2\]](#ref-2), where $|S|$ is the number of elements of a set $S$.

> ### Conjecture 2
>
> For each odd prime $p$,
>
> $$|B_{1,p}|=\begin{cases}p-1 & \text{if }p-1\text{ is cubefree,}\\ (p-1)/2 & \text{otherwise.}\end{cases}$$
>
> Answer. False. The first failure is $p=109$, and [Theorem 1](#theorem-1) gives the correct formula.

> ### Conjecture 3
>
> Let $r\in\{3,5,7\}$. For each odd prime $p$,
>
> $$|B_{r,p}|=\begin{cases}(p-1)/2 & \text{if } p\equiv r\pmod8,\\ p-1 & \text{otherwise.}\end{cases}$$
>
> Answer. True, by [Theorem 1](#theorem-1).

> ### Conjecture 4
>
> Let $r\in\{1,3,5,7\}$. Then
>
> $$\bigcup_{p\text{ odd prime}}B_{r,p}=\{n\in\mathbb N:\sigma_0(8n+r)\equiv0\pmod4\}\setminus\begin{cases}\{3\} & \text{if } r=3,\\ \emptyset & \text{otherwise.}\end{cases}$$
>
> Answer. False for every $r$, by [Theorem 2](#theorem-2).

> ### Conjecture 5
>
> If $n$ is not the difference between a triangular number and a square, then $\sigma_0(8n+1)\equiv0\pmod4$.
>
> Answer. True, by [Theorem 3](#theorem-3).

Two words need a precise meaning. *Cubefree* means not divisible by the cube of any prime. In Conjecture 5, *difference* means a triangular number minus a square, and $0$ counts as both a triangular number and a square. The end of [Section 6](#6-conjecture-5) shows that leaving out $0$ would change nothing.

## 2. Counting divisors

If $N$ is a product of prime powers $q^e$ for different primes $q$, then $\sigma_0(N)$ is the product of the numbers $e+1$. Everything needed about $\sigma_0$ follows from this formula.

> ### Lemma 1
>
> Let $N$ and $M$ be positive integers.
>
> (a) The number $\sigma_0(N)$ is odd exactly when $N$ is a square.
>
> (b) If $p$ is a prime that does not divide $M$, then $\sigma_0(pM)$ is divisible by $4$ exactly when $M$ is not a square.
>
> (c) If $\sigma_0(N)$ is not divisible by $4$, then $N$ is a square or a prime times a square.

Proof. (a) A product of numbers $e+1$ is odd exactly when every $e$ is even, which means that $N$ is a square.

(b) The formula gives $\sigma_0(pM)=2\,\sigma_0(M)$. This is divisible by $4$ exactly when $\sigma_0(M)$ is even, and by (a) that happens exactly when $M$ is not a square.

(c) Every odd exponent $e$ gives an even factor $e+1$. Two odd exponents would make $\sigma_0(N)$ divisible by $4$, so at most one exponent is odd. If no exponent is odd, then $N$ is a square. If only the exponent of the prime $q$ is odd, then $N/q$ is a square. ∎

## 3. Which numbers belong to $B_{r,p}$

The proofs use Dirichlet’s theorem, which says that if $a$ and $b$ have no common factor, then the sequence $an+b$ with $n=0,1,2,\dots$ contains infinitely many primes. The number $m$ is called a square modulo $p$ if $m\equiv s^2\pmod p$ for some integer $s$.

> ### Lemma 2
>
> Let $p$ be an odd prime, let $r$ be $1$, $3$, $5$ or $7$, and let $0\le\beta<p^2$.
>
> (a) If $\beta$ belongs to $B_{r,p}$, then $8\beta+r$ is divisible by $p$ but not by $p^2$.
>
> (b) Suppose that $8\beta+r=pm$, where $p$ does not divide $m$. Then $\beta$ belongs to $B_{r,p}$ unless both $m\equiv1\pmod8$ and $m$ is a square modulo $p$.

Proof. The definition of $B_{r,p}$ is about the numbers $8p^2n+(8\beta+r)$ for $n\ge0$. Note that $8\beta+r$ is odd.

(a) Suppose that $p$ does not divide $8\beta+r$. Then $8p^2$ and $8\beta+r$ have no common factor, so one of the numbers is a prime by Dirichlet’s theorem. A prime has $2$ divisors, so $\beta$ is not in $B_{r,p}$.

Suppose instead that $8\beta+r=p^2m$. Then the numbers are $p^2(8n+m)$, and $m$ is odd. By Dirichlet’s theorem, $8n+m$ is a prime $q$ different from $p$ for some $n$. The number $p^2q$ has $3\cdot2=6$ divisors, so $\beta$ is not in $B_{r,p}$.

(b) Now the numbers are $p(8pn+m)$, and $p$ does not divide $8pn+m$. By [Lemma 1](#lemma-1)(b), $\beta$ fails to belong to $B_{r,p}$ exactly when $8pn+m$ is a square for some $n\ge0$. This happens exactly when $m\equiv1\pmod8$ and $m$ is a square modulo $p$, as shown next.

If $8pn+m=t^2$, then $t$ is odd, and every odd square is $1$ modulo $8$. So $m\equiv t^2\equiv1\pmod8$, and also $m\equiv t^2\pmod p$.

For the other direction, let $m\equiv1\pmod8$ and $m\equiv s^2\pmod p$. By the Chinese remainder theorem there is an integer $t$ with $t\equiv1\pmod8$ and $t\equiv s\pmod p$, and $t$ can be taken so large that $t^2\ge m$. Then $t^2-m$ is divisible by $8$ and by $p$, so $t^2=8pn+m$ for some $n\ge0$. ∎

[Lemma 2](#lemma-2) is not new. It also follows from a general theorem of Craig and Merca [\[1, Theorem 1.1\]](#ref-1). The direct proof is given here because it is short.

Example. Let $r=1$ and $p=3$. For $\beta=0,1,\dots,8$, the number $8\beta+1$ is divisible by $3$ when $\beta$ is $1$, $4$ or $7$, and its values are $9$, $33$ and $57$. The first is divisible by $3^2$, so $1$ is not in $B_{1,3}$. The others are $3\cdot11$ and $3\cdot19$. Since $11$ and $19$ are both $3$ modulo $8$, part (b) says that $4$ and $7$ are in $B_{1,3}$. So $B_{1,3}=\{4,7\}$, and the pattern for $72n+33$ holds for every $n$.

<!-- divisors p=3 rows=8 -->

## 4. Conjectures 2 and 3

> ### Theorem 1
>
> Let $p$ be an odd prime and let $r$ be $1$, $3$, $5$ or $7$. The set $B_{r,p}$ has $(p-1)/2$ elements if $p\equiv r\pmod8$, and $p-1$ elements otherwise.

Proof. By [Lemma 2](#lemma-2)(a), only the values of $\beta$ for which $p$ divides $8\beta+r$ are needed. Since $p$ does not divide $8$, these $\beta$ form one residue class modulo $p$, so there are exactly $p$ of them between $0$ and $p^2-1$. For each one, write $8\beta+r=pm$.

When $\beta$ goes up by $p$, the number $m$ goes up by $8$. So the $p$ values of $m$ all have the same remainder modulo $8$, and they give every remainder modulo $p$ exactly once. One of them is divisible by $p$, and its $\beta$ is not in $B_{r,p}$ by [Lemma 2](#lemma-2)(a). That leaves $p-1$ values.

Next comes the remainder of $m$ modulo $8$. The square of an odd number is $1$ modulo $8$, so multiplying $pm\equiv r$ by $p$ gives $m\equiv pr\pmod8$. In the same way, $pr\equiv1$ holds exactly when $p\equiv r\pmod8$.

If $p\not\equiv r\pmod8$, then $m\not\equiv1\pmod 8$, and [Lemma 2](#lemma-2)(b) says that all $p-1$ remaining values of $\beta$ are in $B_{r,p}$.

If $p\equiv r\pmod8$, then $m\equiv1\pmod8$, and [Lemma 2](#lemma-2)(b) removes the values for which $m$ is a square modulo $p$. The $p-1$ remaining values of $m$ give every nonzero remainder modulo $p$ once, and exactly half of the nonzero remainders are squares. So $(p-1)/2$ values are left. ∎

For $r=3,5,7$, this is Conjecture 3.

For $r=1$, the theorem gives $(p-1)/2$ elements exactly when $8$ divides $p-1$. Conjecture 2 gives $(p-1)/2$ elements when the cube of *any* prime divides $p-1$. Since $8=2^3$, the two rules differ exactly when $p-1$ is divisible by the cube of an odd prime, such as $27$, but not by $8$.

The first such prime is $109$. Here $p-1=108=4\cdot27$, so the conjecture predicts $54$ elements, but $B_{1,109}$ has $108$. No smaller prime fails, because $p-1$ is even, and the only even multiple of $27$ below $108$ is $54$, but $55$ is not prime. The cube of the next odd prime is $125$, which is already larger than $108$.

## 5. Conjecture 4

The cube of a prime gives a counterexample.

> ### Theorem 2
>
> Let $r$ be $1$, $3$, $5$ or $7$, let $p$ be a prime with $p\equiv r\pmod8$, and let $n=(p^3-r)/8$. Then $n$ is an integer, $\sigma_0(8n+r)=4$, and $n$ does not belong to $B_{r,q}$ for any odd prime $q$.

Proof. The congruence $p^2\equiv1\pmod8$ gives $p^3\equiv p\equiv r\pmod8$, so $n$ is an integer. The number $8n+r=p^3$ has the four divisors $1,p,p^2,p^3$. If $n$ belonged to $B_{r,q}$, then by [Lemma 2](#lemma-2)(a) the number $p^3$ would be divisible by $q$ but not by $q^2$. The first condition forces $q=p$, and then the second one fails. ∎

The smallest examples are the following.

| $r$ | $p$ | $8n+r=p^3$ | $n$ |
|---|---|---|---|
| $1$ | $17$ | $4913$ | $614$ |
| $3$ | $3$ | $27$ | $3$ |
| $3$ | $11$ | $1331$ | $166$ |
| $5$ | $5$ | $125$ | $15$ |
| $7$ | $7$ | $343$ | $42$ |

The case $n=3$ is the one exception that Conjecture 4 allows. The other rows show that the conjecture is false for every $r$. By Dirichlet’s theorem there are infinitely many primes $p\equiv r\pmod8$, so there are infinitely many counterexamples for each $r$.

## 6. Conjecture 5

A triangular number is a number of the form $k(k+1)/2$ with $k\ge0$. The proof starts with a fact about primes.

> ### Lemma 3
>
> If $q$ is a prime with $q\equiv1\pmod8$, then $q=u^2-8w^2$ for some integers $u$ and $w$.

Proof. The first step is to find integers $X$ and $Y$ with $2Y^2-X^2=q$. Because $q\equiv1\pmod8$, the number $2$ is a square modulo $q$, so $a^2\equiv2\pmod q$ for some $a$. Let $k$ be the largest integer below $\sqrt q$, and look at the numbers $x-ay$ with $0\le x\le k$ and $0\le y\le k$. There are $(k+1)^2>q$ pairs $(x,y)$ but only $q$ remainders modulo $q$, so two different pairs give the same remainder. Let $X$ and $Y$ be the differences of their $x$ values and their $y$ values. Then $X\equiv aY$, so $X^2\equiv2Y^2\pmod q$, and $X^2-2Y^2$ is a multiple of $q$.

Both $X^2$ and $Y^2$ are smaller than $q$, so $X^2-2Y^2$ lies strictly between $-2q$ and $q$. The only multiples of $q$ in that range are $0$ and $-q$. The value $0$ is impossible, because $X$ and $Y$ are not both $0$ and $\sqrt2$ is irrational. So $2Y^2-X^2=q$.

Now let $u=X+2Y$ and $v=X+Y$. Expanding the squares gives $u^2-2v^2=2Y^2-X^2=q$. So $u$ is odd, and $u^2\equiv1\pmod8$. Since $q\equiv1\pmod8$ too, $2v^2$ is divisible by $8$, and $v$ is even. Writing $v=2w$ gives $q=u^2-8w^2$. ∎

> ### Theorem 3
>
> If $n\ge0$ is not a triangular number minus a square, then $\sigma_0(8n+1)$ is divisible by $4$.

Proof. The goal is to show that if $\sigma_0(8n+1)$ is *not* divisible by $4$, then $n$ is a triangular number minus a square. By [Lemma 1](#lemma-1)(c), $8n+1$ is a square or a prime times a square. The claim is that in both cases

$$8n+1=U^2-8W^2\quad\text{for some integers } U\ge0 \text{ and } W.$$

If $8n+1$ is a square, take $W=0$. If $8n+1=qs^2$ with $q$ prime, then $s$ is odd, so $s^2\equiv1\pmod 8$ and therefore $q\equiv1\pmod8$. [Lemma 3](#lemma-3) gives $q=u^2-8w^2$, and multiplying by $s^2$ gives the claim with $U=|us|$ and $W=ws$.

The equation shows that $U$ is odd, so $U=2k+1$ with $k\ge0$. Then $U^2=4k(k+1)+1$, and solving for $n$ gives

$$n=\frac{k(k+1)}2-W^2.$$ ∎

Example. For $n=2$, the number $8n+1=17$ is prime and has $2$ divisors. Here $17=5^2-8\cdot1^2$, so $k=2$ and $W=1$, and indeed $2=3-1$.

Leaving out $0$ as a triangular number or as a square would not change Conjecture 5. If $8n+1=U^2-8W^2$ with $U\ge1$ and $W\ge0$, then expanding the squares shows that

$$8n+1=(3U+8W)^2-8(U+3W)^2.$$

In this new solution $3U+8W\ge3$ and $U+3W\ge1$, so neither the triangular number nor the square is $0$.

## 7. Computer check

Lean is a program that checks every step of a mathematical proof. The file Merca.lean, published with this paper at [doi:10.5281/zenodo.25513189](https://doi.org/10.5281/zenodo.25513189), contains proofs of Theorems [1](#theorem-1), [2](#theorem-2) and [3](#theorem-3) and of the failure of Conjecture 2 at $p=109$. Lean 4.38.0-rc2 with the library Mathlib accepted the file on December 22, 2026.

This paper has not been peer reviewed. How the proofs were found and written is in Section 7 of [the PDF](/research/merca.pdf).

## References

[1] W. Craig and M. Merca, *On Ramanujan-type congruences for multiplicative functions*, Rev. R. Acad. Cienc. Exactas Fís. Nat. Ser. A Mat. 116 (2022), no. 3, article 128. [arXiv:2112.05649](https://arxiv.org/abs/2112.05649), [doi:10.1007/s13398-022-01272-y](https://doi.org/10.1007/s13398-022-01272-y), though Springer’s servers are down as of December&nbsp;28,&nbsp;2026.

[2] M. Merca, *Families of Ramanujan-type congruences modulo 4 for the number of divisors*, Axioms 11 (2022), no. 7, article 342. [doi:10.3390/axioms11070342](https://doi.org/10.3390/axioms11070342).
